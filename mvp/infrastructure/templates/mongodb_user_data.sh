#!/bin/bash
# MongoDB User Data Script for EC2 instances
# Sets up MongoDB replica set for Momento app

# Update system
yum update -y

# Install MongoDB
cat > /etc/yum.repos.d/mongodb-org-7.0.repo << EOF
[mongodb-org-7.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/amazon/2/mongodb-org/7.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-7.0.asc
EOF

yum install -y mongodb-org

# Create MongoDB data directory
mkdir -p /data/db
chown -R mongod:mongod /data

# Configure MongoDB
cat > /etc/mongod.conf << EOF
storage:
  dbPath: /data/db
  journal:
    enabled: true

systemLog:
  destination: file
  logAppend: true
  path: /var/log/mongodb/mongod.log

net:
  port: 27017
  bindIp: 0.0.0.0

replication:
  replSetName: ${replica_set_name}

security:
  authorization: enabled

operationProfiling:
  mode: slowOp
  slowOpThresholdMs: 100
EOF

# Start MongoDB
systemctl enable mongod
systemctl start mongod

# Wait for MongoDB to start
sleep 10

# Initialize replica set (only on first node)
if [ "${node_index}" -eq 0 ]; then
  # Get instance IPs from metadata
  INSTANCE_IPS=$(curl -s http://169.254.169.254/latest/meta-data/network/interfaces/macs/$(curl -s http://169.254.169.254/latest/meta-data/mac)/vpc-ipv4-cidr-block)
  
  # Create replica set configuration
  cat > /tmp/rs-init.js << EOF
rs.initiate({
  _id: "${replica_set_name}",
  members: [
    { _id: 0, host: "${INSTANCE_IPS}:27017" },
    { _id: 1, host: "mongodb-1:27017" },
    { _id: 2, host: "mongodb-2:27017" }
  ]
})
EOF

  # Initialize replica set
  mongo --eval "$(cat /tmp/rs-init.js)"
  
  # Create admin user
  mongo --eval "
    use admin
    db.createUser({
      user: 'momento_admin',
      pwd: '${admin_password}',
      roles: [
        { role: 'userAdminAnyDatabase', db: 'admin' },
        { role: 'readWriteAnyDatabase', db: 'admin' },
        { role: 'dbAdminAnyDatabase', db: 'admin' }
      ]
    })
  "
  
  # Create application database and user
  mongo --eval "
    use momento
    db.createUser({
      user: 'momento_app',
      pwd: '${app_password}',
      roles: [
        { role: 'readWrite', db: 'momento' }
      ]
    })
  "
fi

# Create log file for debugging
echo "MongoDB setup completed on $(date)" >> /var/log/mongodb-setup.log 