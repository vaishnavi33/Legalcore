#!/usr/bin/env bash
# One-time preparation of a fresh Ubuntu server (AWS Lightsail, Ubuntu 24.04).
# Installs Docker, adds 2 GB of swap so the website can be built on a 2 GB plan, and turns on automatic security updates.
#   sudo bash deploy/setup-server.sh
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "Please run with sudo:  sudo bash deploy/setup-server.sh" >&2
  exit 1
fi

echo "==> Updating the package list"
apt-get update -y

if ! command -v docker >/dev/null 2>&1; then
  echo "==> Installing Docker"
  curl -fsSL https://get.docker.com | sh
else
  echo "==> Docker is already installed"
fi
systemctl enable --now docker

# Let the normal login user (ubuntu on Lightsail) run docker without sudo. Takes effect at the next login.
LOGIN_USER="${SUDO_USER:-ubuntu}"
if id "$LOGIN_USER" >/dev/null 2>&1; then
  usermod -aG docker "$LOGIN_USER"
fi

if ! swapon --show | grep -q /swapfile; then
  echo "==> Adding 2 GB of swap (building the website needs more memory than a 2 GB plan has)"
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
else
  echo "==> Swap is already set up"
fi

echo "==> Turning on automatic security updates"
DEBIAN_FRONTEND=noninteractive apt-get install -y unattended-upgrades >/dev/null
dpkg-reconfigure -f noninteractive unattended-upgrades

# Keep Docker's own logs from filling the disk.
if [ ! -f /etc/docker/daemon.json ]; then
  cat > /etc/docker/daemon.json <<'JSON'
{ "log-driver": "json-file", "log-opts": { "max-size": "10m", "max-file": "3" } }
JSON
  systemctl restart docker
fi

echo
echo "Done. Docker $(docker --version | cut -d' ' -f3 | tr -d ,) is installed."
echo "Next:  bash deploy/configure.sh"
