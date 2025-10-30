#!/bin/bash

echo "🗄️ Initializing Momento Databases"
echo "================================="

# Source AWS environment
source setup-aws-env.sh

echo "🐘 Initializing PostgreSQL database..."
echo "Connecting to: $POSTGRES_HOST"

# Initialize PostgreSQL schema
PGPASSWORD=$POSTGRES_PASSWORD psql -h $POSTGRES_HOST -U $POSTGRES_USER -d $POSTGRES_DB -f services/database-schemas.sql

if [ $? -eq 0 ]; then
    echo "✅ PostgreSQL schema created successfully!"
else
    echo "❌ PostgreSQL schema creation failed. Check connection and credentials."
fi

echo ""
echo "🍃 Initializing MongoDB collections..."
echo "Connecting to: $MONGODB_HOST"

# Initialize MongoDB collections
mongo "$MONGODB_URI" services/mongodb-schemas.js

if [ $? -eq 0 ]; then
    echo "✅ MongoDB collections created successfully!"
else
    echo "❌ MongoDB initialization failed. Check connection and credentials."
fi

echo ""
echo "🎯 Database initialization complete!"
echo "You can now start the services with: ./demo-start-all.sh"
