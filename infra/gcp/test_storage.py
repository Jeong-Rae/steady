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
        prices.SEED.parent.mkdir(parents=True)
        prices.SEED.write_text("date,open,high,low,close,volume\n2025-01-02,10,12,9,11,500\n")
        shutil.copyfile(prices.SEED, prices.CANDIDATE)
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

        with patch("prices.gcloud", side_effect=copy) as cli:
            prices.publish()
            prices.LOCAL.unlink()
            prices.pull()
            prices.pull()
            self.assertEqual(cli.call_count, 3)
            self.assertEqual(prices.LOCAL.read_bytes(), prices.SEED.read_bytes())

    def test_incomplete_update_cannot_replace_manifest(self):
        prices.MANIFEST.write_text(json.dumps(prices.metadata(prices.SEED)))
        shutil.copyfile(prices.SEED, prices.LOCAL)
        prices.CANDIDATE.write_bytes(prices.SEED.read_bytes().replace(b"01-02", b"01-03"))
        with patch("prices.gcloud") as cli, self.assertRaises(SystemExit):
            prices.publish()
        cli.assert_not_called()

    def test_corrupted_download_preserves_previous_file(self):
        prices.MANIFEST.write_text(json.dumps(prices.metadata(prices.SEED)))
        prices.LOCAL.write_text("previous")
        with patch("prices.gcloud", side_effect=lambda *args: Path(args[-1]).write_text("corrupt")):
            with self.assertRaises(SystemExit):
                prices.pull()
        self.assertEqual(prices.LOCAL.read_text(), "previous")
