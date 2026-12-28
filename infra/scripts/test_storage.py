import json
import os
from pathlib import Path
import shutil
import tempfile
import unittest
from unittest.mock import patch

import prices
import storage


@patch.dict(os.environ, STEADY_PROJECT="steady-example", STEADY_BUCKET="steady-example-prices",
            STEADY_PUBLISHER="user:publisher@example.com", STEADY_READER="")
class StorageTest(unittest.TestCase):
    def test_matching_bucket_needs_no_mutations(self):
        bucket = {"name": "steady-example-prices", "location": "ASIA-NORTHEAST3",
                  "storageClass": "STANDARD", "iamConfiguration": {
                      "publicAccessPrevention": "enforced", "uniformBucketLevelAccess": {"enabled": True}}}
        policy = {"bindings": [{"role": "roles/storage." + role, "members": [os.environ["STEADY_PUBLISHER"]]}
                               for role in ("objectViewer", "objectCreator")]}
        with patch("storage.gcloud", side_effect=[[bucket], policy]) as cli:
            storage.configure(True)
            self.assertEqual([c.args[1] for c in cli.call_args_list], ["list", "get-iam-policy"])

    def test_query_failure_does_not_create_bucket(self):
        with patch("storage.gcloud", side_effect=SystemExit(1)) as cli:
            with self.assertRaises(SystemExit):
                storage.configure(True)
            self.assertEqual(cli.call_count, 1)

    def test_wrong_location_blocks_role_changes(self):
        with patch("storage.gcloud", return_value=[{"name": "steady-example-prices", "location": "US"}]) as cli:
            with self.assertRaises(SystemExit):
                storage.configure(True)
            self.assertEqual(cli.call_count, 1)


class PricesTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.addCleanup(os.chdir, Path.cwd())
        os.chdir(folder.name)
        prices.CACHE.mkdir()
        prices.MANIFEST.parent.mkdir(parents=True)
        prices.CANDIDATES.mkdir()
        version = {}
        for symbol in prices.MARKETS:
            path = prices.CACHE / f"{symbol}.csv"
            opened = "10" if symbol == "005930" else "10.0123"
            path.write_text("date,open,high,low,close,volume\n"
                            f"2016-12-28,{opened},12,9,11,500\n2026-12-28,10,12,9,11,500\n")
            version[symbol] = prices.metadata(symbol, path)
            shutil.copyfile(path, prices.CANDIDATES / path.name)
        prices.MANIFEST.write_text(json.dumps(version))
        env = patch.dict(os.environ, STEADY_BUCKET="steady-example-prices")
        env.start()
        self.addCleanup(env.stop)

    def test_verified_version_can_be_restored_and_used_offline(self):
        def copy(*args):
            source, target = args[-2:]
            if target.startswith("gs://"):
                self.assertIn("--if-generation-match=0", args)
                shutil.copyfile(source, "remote.csv")
            else:
                shutil.copyfile("remote.csv", target)

        candidate = prices.CANDIDATES / "AAPL.csv"
        candidate.write_text(candidate.read_text().replace("10.0123", "10.0124"))
        local = prices.CACHE / "AAPL.csv"
        with patch("prices.gcloud", side_effect=copy) as cli:
            prices.publish()
            local.unlink()
            prices.pull()
            prices.pull()
            self.assertEqual(cli.call_count, 3)
            self.assertEqual(local.read_bytes(), candidate.read_bytes())

    def test_incomplete_update_cannot_replace_manifest(self):
        original = prices.MANIFEST.read_bytes()
        path = prices.CANDIDATES / "005930.csv"
        path.write_text(path.read_text().replace("2026-12-28", "2026-12-24"))
        with patch("prices.gcloud") as cli, self.assertRaises(SystemExit):
            prices.publish()
        cli.assert_not_called()
        self.assertEqual(prices.MANIFEST.read_bytes(), original)

    def test_mismatched_us_sessions_prevent_all_uploads(self):
        path = prices.CANDIDATES / "SPY.csv"
        path.write_text(path.read_text() + "2026-12-29,10,12,9,11,500\n")
        with patch("prices.gcloud") as cli, self.assertRaises(SystemExit):
            prices.publish()
        cli.assert_not_called()

    def test_corrupted_last_download_preserves_every_previous_file(self):
        def download(_, remote, target):
            path = Path(target)
            if "QQQ" in remote:
                path.write_text("corrupt")
            else:
                shutil.copyfile(prices.CANDIDATES / path.name, path)

        for path in prices.CACHE.glob("*.csv"):
            path.write_text("previous")
        with patch("prices.gcloud", side_effect=download), self.assertRaises(SystemExit):
            prices.pull()
        for path in prices.CACHE.glob("*.csv"):
            self.assertEqual(path.read_text(), "previous")
