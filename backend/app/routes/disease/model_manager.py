import os
import json
import logging
from pathlib import Path
from huggingface_hub import snapshot_download
from huggingface_hub.utils import GatedRepoError, HfHubHTTPError
import huggingface_hub.utils as hf_utils
import logging

logging.getLogger("huggingface_hub").setLevel(logging.ERROR)
try:
    hf_utils.disable_progress_bars()
except Exception:
    pass
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

REGISTRY_PATH = Path(__file__).parent / "model_registry.json"
MODELS_DIR = Path(__file__).parent.parent.parent.parent / "models" / "hf_cache"

MODELS_DIR.mkdir(parents=True, exist_ok=True)

class ModelManager:
    def __init__(self):
        self.registry = self._load_registry()
        self.loaded_models = {}

    def _load_registry(self):
        if not REGISTRY_PATH.exists():
            raise FileNotFoundError(f"Registry not found at {REGISTRY_PATH}")
        with open(REGISTRY_PATH, "r", encoding="utf-8") as f:
            return json.load(f)

    def get_registry(self):
        return self.registry

    def download_model(self, repo_id: str, revision: str, requires_auth: bool) -> str | None:
        """Downloads model from HuggingFace, returns local path or None if failed."""
        token = os.getenv("HF_TOKEN") if requires_auth else None
        
        if requires_auth and not token:
            logger.warning(f"Skipping {repo_id}: HF_TOKEN not set but required.")
            return None

        try:
            logger.info(f"Downloading/verifying {repo_id} at {revision}...")
            path = snapshot_download(
                repo_id=repo_id,
                revision=revision,
                token=token,
                cache_dir=str(MODELS_DIR),
                local_files_only=False
            )
            return path
        except (GatedRepoError, HfHubHTTPError) as e:
            logger.error(f"Failed to access {repo_id}. It might be gated or token is invalid. Error: {e}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error downloading {repo_id}: {e}")
            return None

    def initialize_eager_models(self):
        """Downloads and marks eager models. Actual model loading is deferred to adapters."""
        for model_cfg in self.registry:
            if model_cfg.get("enabled") and model_cfg.get("status") == "active":
                if model_cfg.get("load_policy") == "eager":
                    path = self.download_model(
                        model_cfg["repo"], 
                        model_cfg["revision"], 
                        model_cfg["requires_hf_auth"]
                    )
                    if not path:
                        model_cfg["status"] = "unavailable"
                    else:
                        model_cfg["local_path"] = path

    def get_model_path(self, repo_id: str) -> str | None:
        """Get local path for a model, downloading it if necessary (lazy load)."""
        model_cfg = next((m for m in self.registry if m["repo"] == repo_id), None)
        if not model_cfg or not model_cfg.get("enabled") or model_cfg.get("status") != "active":
            return None
            
        if "local_path" in model_cfg:
            return model_cfg["local_path"]
            
        # Lazy download
        path = self.download_model(
            model_cfg["repo"], 
            model_cfg["revision"], 
            model_cfg["requires_hf_auth"]
        )
        if not path:
            model_cfg["status"] = "unavailable"
            return None
            
        model_cfg["local_path"] = path
        return path

# Singleton instance
model_manager = ModelManager()
