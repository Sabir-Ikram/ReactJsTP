# Kubernetes Deployment Guide for Library Frontend

## 📋 Overview
This guide explains how to deploy the React frontend alongside the existing Node.js backend on GKE using a single Ingress.

## 🏗️ Architecture

```
Internet
   ↓
Ingress Controller (1 Public IP)
   ├─→ /     → frontend-service → React App (Nginx)
   └─→ /api  → node-api-service → Node.js API
```

## 🚀 Deployment Steps

### 1. Build and Push Docker Image

```bash
# Set your GCP project ID
export PROJECT_ID="your-gcp-project-id"

# Build the Docker image
docker build -t gcr.io/$PROJECT_ID/library-frontend:latest .

# Push to Google Container Registry
docker push gcr.io/$PROJECT_ID/library-frontend:latest
```

### 2. Update Deployment Configuration

Edit `k8s/frontend-deployment.yaml` and replace `YOUR_PROJECT_ID` with your actual GCP project ID.

### 3. Deploy to Kubernetes

```bash
# Apply frontend resources
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml

# Apply Ingress (routes both frontend and backend)
kubectl apply -f k8s/ingress.yaml
```

### 4. Verify Deployment

```bash
# Check pods
kubectl get pods -l app=frontend

# Check services
kubectl get svc frontend-service
kubectl get svc node-api-service

# Check Ingress (may take 5-10 minutes to get external IP)
kubectl get ingress library-ingress
```

### 5. Access Your Application

```bash
# Get the external IP
kubectl get ingress library-ingress

# Wait for EXTERNAL-IP to appear (not <pending>)
# Then access:
# http://<EXTERNAL-IP>/        → Frontend
# http://<EXTERNAL-IP>/api     → Backend API
```

## 🔒 Enable HTTPS (Optional but Recommended)

### 1. Point your domain to the Ingress IP

Create an A record pointing your domain to the Ingress external IP.

### 2. Create SSL Certificate

Edit `k8s/ssl-certificate.yaml` and uncomment the configuration. Replace `your-domain.com` with your actual domain.

```bash
kubectl apply -f k8s/ssl-certificate.yaml
```

### 3. Update Ingress

Edit `k8s/ingress.yaml` and uncomment the SSL annotations:
```yaml
networking.gke.io/managed-certificates: "library-cert"
kubernetes.io/ingress.allow-http: "false"
```

Apply the changes:
```bash
kubectl apply -f k8s/ingress.yaml
```

## 🔍 How Ingress Routes Traffic

### Request Flow

1. **User visits `http://your-app.com/`**
   ```
   Browser → Ingress → frontend-service:80 → Nginx → React App (index.html)
   ```

2. **React app calls `/api/books`**
   ```
   Browser → Ingress → node-api-service:3000 → Node.js API
   ```

### Key Concepts

- **Ingress Controller**: GKE automatically provisions a Google Cloud Load Balancer
- **Path-based routing**: Ingress inspects URL path and routes to appropriate service
- **ClusterIP services**: Both frontend and backend use ClusterIP (internal only)
- **Single public IP**: Only Ingress is exposed to the internet
- **Relative paths**: React app uses `/api` which Ingress routes to backend

### Benefits

✅ **One IP address**: Cheaper and simpler than multiple LoadBalancers  
✅ **HTTPS ready**: Easy SSL certificate management with Google-managed certs  
✅ **Clean separation**: Frontend and backend remain independent services  
✅ **Production standard**: Industry best practice for microservices  
✅ **No CORS issues**: Same origin for frontend and backend  

## 🛠️ Troubleshooting

### Ingress not getting external IP
```bash
# Check Ingress events
kubectl describe ingress library-ingress

# Typically takes 5-10 minutes on GKE
```

### Frontend can't reach backend
```bash
# Verify backend service exists
kubectl get svc node-api-service

# Check Ingress routing
kubectl describe ingress library-ingress

# Check browser console for errors
```

### Pod not starting
```bash
# Check pod logs
kubectl logs -l app=frontend

# Check pod status
kubectl describe pod <pod-name>
```

## 📊 Monitoring

```bash
# Watch pods
kubectl get pods -l app=frontend -w

# View logs
kubectl logs -f deployment/frontend-deployment

# Check resource usage
kubectl top pods -l app=frontend
```

## 🔄 Updates

```bash
# Build new image with version tag
docker build -t gcr.io/$PROJECT_ID/library-frontend:v1.0.1 .
docker push gcr.io/$PROJECT_ID/library-frontend:v1.0.1

# Update deployment
kubectl set image deployment/frontend-deployment frontend=gcr.io/$PROJECT_ID/library-frontend:v1.0.1

# Or apply updated YAML
kubectl apply -f k8s/frontend-deployment.yaml
```

## 📝 Important Notes

- **Backend API path**: All backend endpoints must start with `/api` (already configured in apiClient.js)
- **Environment variables**: Currently none required. Add ConfigMaps/Secrets if needed.
- **Scaling**: Adjust `replicas` in deployment.yaml as needed
- **Resources**: Tune CPU/memory limits based on actual usage
- **Cost**: Ingress creates a Google Cloud Load Balancer (~$18/month)

## 🎯 Next Steps

1. Set up monitoring (Cloud Monitoring, Prometheus)
2. Configure autoscaling (HPA)
3. Set up CI/CD pipeline (Cloud Build, GitHub Actions)
4. Implement proper logging aggregation
5. Set up staging environment
