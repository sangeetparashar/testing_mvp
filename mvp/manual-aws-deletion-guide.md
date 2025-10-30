# 🗑️ Manual AWS Resource Deletion Guide

Since we need AWS credentials to delete resources via CLI, here's a step-by-step guide to manually delete all AWS resources through the AWS Console to stop billing.

## 💰 **Cost Savings: ~$630/month**

## 🔍 **Step-by-Step Deletion Process**

### **1. EKS Cluster & Node Groups**
1. Go to **EKS Console** → **Clusters**
2. Find cluster: `momento-cluster`
3. Delete all node groups first:
   - `momento-cluster-general-*`
   - `momento-cluster-spot-*`
4. Wait for node groups to be deleted (5-10 minutes)
5. Delete the cluster: `momento-cluster`

### **2. RDS Aurora PostgreSQL Cluster**
1. Go to **RDS Console** → **Databases**
2. Find cluster: `momento-postgresql`
3. Delete cluster instances first:
   - `momento-postgresql-0`
   - `momento-postgresql-1`
4. Delete the cluster: `momento-postgresql`
5. **Skip final snapshot** (to save costs)

### **3. EC2 Instances (MongoDB)**
1. Go to **EC2 Console** → **Instances**
2. Find instances with name: `momento-mongodb-*`
3. Terminate all instances
4. **Delete associated EBS volumes** (if any)

### **4. ElastiCache Redis Cluster**
1. Go to **ElastiCache Console** → **Redis clusters**
2. Find cluster: `momento-redis`
3. Delete the cluster
4. **Skip final snapshot** (to save costs)

### **5. MSK Kafka Cluster**
1. Go to **MSK Console** → **Clusters**
2. Find cluster: `momento-kafka`
3. Delete the cluster

### **6. VPC and Networking**
1. Go to **VPC Console** → **Your VPCs**
2. Find VPC: `momento-vpc`
3. Delete in this order:
   - **NAT Gateways** (in VPC → NAT Gateways)
   - **Internet Gateways** (detach first, then delete)
   - **Route Tables** (except main)
   - **Security Groups** (except default)
   - **Subnets**
   - **VPC** (the VPC itself)

### **7. WAF (Web Application Firewall)**
1. Go to **WAF Console** → **Web ACLs**
2. Find: `momento-waf`
3. Delete the Web ACL

### **8. CloudWatch Log Groups**
1. Go to **CloudWatch Console** → **Logs** → **Log groups**
2. Delete these log groups:
   - `/aws/eks/momento/app-logs`
   - `/aws/msk/momento/kafka-logs`

### **9. Secrets Manager**
1. Go to **Secrets Manager Console**
2. Find secrets with name containing: `momento`
3. Delete all momento-related secrets

### **10. S3 Buckets (if any)**
1. Go to **S3 Console**
2. Look for buckets with `momento` in the name
3. Empty and delete buckets

## ⚠️ **Important Notes**

- **Data Loss**: This will permanently delete all data
- **No Recovery**: Once deleted, data cannot be recovered
- **Billing**: You'll see cost reduction within 24-48 hours
- **Recreation**: Use `./recreate-aws-infrastructure.sh` to recreate later

## 🚀 **To Recreate Later**

When you're ready to resume development:

```bash
# 1. Configure AWS credentials
./aws-cli/v2/dist/aws configure --profile momento

# 2. Recreate infrastructure
./recreate-aws-infrastructure.sh

# 3. Initialize databases
./initialize-databases.sh

# 4. Deploy applications
./deploy-to-aws.sh
```

## 📊 **Expected Cost Savings**

| Service | Monthly Cost | Status After Deletion |
|---------|-------------|----------------------|
| EKS Cluster | ~$150 | $0 |
| PostgreSQL Aurora | ~$200 | $0 |
| MongoDB EC2 | ~$50 | $0 |
| Redis ElastiCache | ~$80 | $0 |
| MSK Kafka | ~$100 | $0 |
| VPC & Networking | ~$50 | $0 |
| **Total** | **~$630** | **$0** |

## ✅ **Verification**

After deletion, check:
- AWS Billing Dashboard shows reduced costs
- No resources appear in respective service consoles
- Monthly bill should drop by ~$630

---

**Time to complete**: 15-30 minutes
**Cost savings**: ~$630/month
**Recreation time**: 15-20 minutes when needed

