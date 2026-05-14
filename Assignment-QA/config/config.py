#!/usr/bin/env python3
"""
Environment Configuration Manager
"""
import json
from pathlib import Path


class EnvironmentConfig:
    """Manage environment configurations"""

    VALID_ENVIRONMENTS = ["test", "staging", "production"]

    def __init__(self, env="test"):
        self.env = env if env in self.VALID_ENVIRONMENTS else "test"
        self.config = self._load_config()

    def _load_config(self):
        """Load environment configuration"""
        config_file = Path(__file__).parent / "environments.json"
        with open(config_file, "r") as f:
            all_configs = json.load(f)
        return all_configs.get(self.env, all_configs["test"])

    def get(self, key, default=None):
        """Get configuration value"""
        return self.config.get(key, default)

    @property
    def base_url(self):
        return self.config.get("base_url")

    @property
    def username(self):
        return self.config.get("username")

    @property
    def password(self):
        return self.config.get("password")

    @property
    def timeout(self):
        return self.config.get("timeout", 30000)

    @property
    def browser(self):
        return self.config.get("browser", "chromium")

    @property
    def headless(self):
        return self.config.get("headless", True)

    @property
    def screenshot_on_failure(self):
        return self.config.get("screenshot_on_failure", True)

    @property
    def log_level(self):
        return self.config.get("log_level", "INFO")
