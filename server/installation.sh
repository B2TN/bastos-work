#!/usr/bin/env bash
# Prépare un serveur Debian 12 ou 13 neuf. À lancer en root, relançable sans risque.
# Durcit SSH, active pare-feu, fail2ban et mises à jour automatiques, installe Docker et restic.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "À lancer en root."; exit 1; }
. /etc/os-release
[ "$ID" = debian ] || { echo "Prévu pour Debian, trouvé : $ID."; exit 1; }
USER_NAME=${1:-bastos}

# Sans clé SSH déjà en place, couper les mots de passe fermerait la porte pour de bon.
if ! grep -qE '^(ssh|ecdsa|sk)-' /root/.ssh/authorized_keys 2>/dev/null; then
  echo "Aucune clé dans /root/.ssh/authorized_keys. Ajoute ta clé publique (voir DEPLOY.md), puis relance."
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get -y upgrade
apt-get install -y ca-certificates curl git ufw fail2ban python3-systemd unattended-upgrades restic sudo

echo "== Utilisateur $USER_NAME"
id "$USER_NAME" >/dev/null 2>&1 || adduser --disabled-password --gecos '' "$USER_NAME"
usermod -aG sudo "$USER_NAME"
install -d -m 700 -o "$USER_NAME" -g "$USER_NAME" "/home/$USER_NAME/.ssh"
install -m 600 -o "$USER_NAME" -g "$USER_NAME" /root/.ssh/authorized_keys "/home/$USER_NAME/.ssh/authorized_keys"
echo "$USER_NAME ALL=(ALL) NOPASSWD:ALL" > "/etc/sudoers.d/90-$USER_NAME"
chmod 440 "/etc/sudoers.d/90-$USER_NAME"

echo "== SSH par clé uniquement"
cat > /etc/ssh/sshd_config.d/00-bastos.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
MaxAuthTries 4
X11Forwarding no
EOF
sshd -t
systemctl reload ssh

echo "== Pare-feu"
ufw default deny incoming
ufw default allow outgoing
ufw limit OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "== fail2ban"
cat > /etc/fail2ban/jail.d/bastos.conf <<'EOF'
[sshd]
enabled = true
backend = systemd
maxretry = 5
bantime = 1h
bantime.increment = true
EOF
systemctl enable fail2ban
systemctl restart fail2ban

echo "== Mises à jour de sécurité automatiques"
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF
cat > /etc/apt/apt.conf.d/52bastos <<'EOF'
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-Time "04:30";
EOF

echo "== Docker (dépôt officiel)"
if ! command -v docker >/dev/null; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  cat > /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/debian
Suites: $VERSION_CODENAME
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
  apt-get update
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi

install -d -m 750 -o "$USER_NAME" -g "$USER_NAME" /opt/bastos
echo
echo "Terminé. SANS fermer cette fenêtre, vérifie dans une autre : ssh $USER_NAME@<IP du serveur>"
