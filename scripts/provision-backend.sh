#!/usr/bin/env bash
set -euo pipefail

dnf install -y -q curl tar gzip firewalld
systemctl enable --now firewalld

# Install Java 25 (Eclipse Temurin 25 via Adoptium RPM repo)
cat <<'EOF' >/etc/yum.repos.d/adoptium.repo
[Adoptium]
name=Adoptium
baseurl=https://packages.adoptium.net/artifactory/rpm/centos/9/$basearch
enabled=1
gpgcheck=1
gpgkey=https://packages.adoptium.net/artifactory/api/gpg/key/public
EOF
dnf install -y -q temurin-25-jdk

useradd --system --no-create-home --shell /sbin/nologin lms || true
mkdir -p /opt/lms /opt/lms/data
chown -R lms:lms /opt/lms

# Build JAR if Maven wrapper is present in /vagrant/lms-backend
if [ -f /vagrant/lms-backend/mvnw ]; then
  cd /vagrant/lms-backend
  chmod +x mvnw
  ./mvnw -q -DskipTests package
  cp target/*.jar /opt/lms/app.jar
elif ls /vagrant/lms-backend/target/*.jar 1>/dev/null 2>&1; then
  cp /vagrant/lms-backend/target/*.jar /opt/lms/app.jar
else
  echo "Error: No JAR or mvnw found in /vagrant/lms-backend" >&2
  exit 1
fi

chown lms:lms /opt/lms/app.jar

# Run Spring Boot JAR under systemd with persistent H2 storage at /opt/lms/data/lmsdb
cat <<'EOF' >/etc/systemd/system/lms-backend.service
[Unit]
Description=Library Management System Backend (Spring Boot)
After=network.target

[Service]
User=lms
Group=lms
WorkingDirectory=/opt/lms
Environment="SPRING_PROFILES_ACTIVE=prod"
Environment="DB_URL=jdbc:h2:file:/opt/lms/data/lmsdb;DB_CLOSE_ON_EXIT=FALSE"
Environment="DB_USERNAME=sa"
Environment="DB_PASSWORD="
Environment="SERVER_PORT=8080"
ExecStart=/usr/bin/java -Xms256m -Xmx1024m -jar /opt/lms/app.jar
SuccessExitStatus=143
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

# Allow frontend VM (192.168.56.10) to reach port 8080
firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.56.10/32" port protocol="tcp" port="8080" accept'
firewall-cmd --reload

systemctl daemon-reload
systemctl enable --now lms-backend.service
