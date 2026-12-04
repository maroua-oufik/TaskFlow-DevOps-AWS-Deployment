 # TaskFlow – DevOps & AWS Deployment

A full-stack task management application deployed on AWS using Terraform, Docker, and GitLab CI/CD.

This project demonstrates the implementation of a cloud infrastructure, containerization, CI/CD automation, and application deployment on AWS.

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Technologies](#technologies)
- [AWS Infrastructure](#aws-infrastructure)
- [CI/CD Pipeline](#cicd-pipeline)
- [Application Deployment](#application-deployment)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Security Considerations](#security-considerations)
- [Cleanup](#cleanup)
- [What I Learned](#what-i-learned)

## Project Overview

TaskFlow is a task management application built with the MERN-style architecture (React, Node.js, Express, and MySQL).

The main objective of this project was to go beyond application development and implement a complete DevOps workflow, from infrastructure provisioning to cloud deployment.

### Main objectives

- Provision AWS infrastructure using Terraform.
- Containerize the application using Docker.
- Orchestrate services using Docker Compose.
- Automate code validation and image building with GitLab CI/CD.
- Store Docker images in GitLab Container Registry.
- Deploy the application on an AWS EC2 instance.
- Configure communication between the frontend, backend, and database.

## Architecture

The application runs on AWS EC2 using Docker Compose.

### Infrastructure architecture

```text
                         Internet
                            |
                     Internet Gateway
                            |
                     Public Subnet
                            |
                       EC2 Instance
                            |
                     Docker Compose
                            |
              +-------------+-------------+
              |             |             |
           Nginx         Backend        MySQL
          Frontend      Express API     Database
              |             |
              +-------------+
```

The AWS infrastructure also includes a private subnet, NAT Gateway, route tables, and an Elastic IP for the NAT Gateway.

### Application services

| Service | Description |
|---|---|
| Frontend | React application served by Nginx |
| Backend | Node.js and Express REST API |
| Database | MySQL 8.0 |
| Nginx | Serves the frontend and proxies API requests |
| Docker Compose | Orchestrates application containers |

## Technologies

### Cloud & Infrastructure
- AWS
- Amazon EC2
- Amazon VPC
- Public and Private Subnets
- Internet Gateway
- NAT Gateway
- Route Tables
- Elastic IP
- Terraform

### DevOps
- Docker
- Docker Compose
- GitLab CI/CD
- GitLab Container Registry
- Linux (Amazon Linux 2023)
- SSH

### Application
- React
- Vite
- Node.js
- Express.js
- MySQL
- Nginx

## AWS Infrastructure

The infrastructure is provisioned using Terraform.

The main resources include:

- VPC with CIDR block `10.0.0.0/16`
- Public subnet: `10.0.1.0/24`
- Private subnet: `10.0.2.0/24`
- Internet Gateway
- Public and private route tables
- NAT Gateway
- Elastic IP
- EC2 instance

Terraform manages the infrastructure lifecycle, allowing resources to be created, updated, and destroyed through configuration files.

### Terraform commands

Initialize Terraform:

```bash
terraform init
```

Validate the configuration:

```bash
terraform validate
```

Preview infrastructure changes:

```bash
terraform plan
```

Create the infrastructure:

```bash
terraform apply
```

Destroy the infrastructure:

```bash
terraform destroy
```

## CI/CD Pipeline

GitLab CI/CD is used to automate the application workflow.

The pipeline includes the following activities:

1. **Lint:** Check code quality for the frontend and backend.
2. **Test:** Run frontend and backend tests.
3. **Build:** Build Docker images for the application services.
4. **Push:** Publish Docker images to GitLab Container Registry.

Docker images are tagged with the corresponding Git commit SHA to identify the version being deployed.

Example:

```text
registry.gitlab.com/<namespace>/<project>/backend:<commit-sha>

registry.gitlab.com/<namespace>/<project>/frontend:<commit-sha>
```

## Application Deployment

The application is deployed on an AWS EC2 instance running Amazon Linux 2023.

### Deployment workflow

1. Connect to the EC2 instance through SSH.
2. Authenticate with GitLab Container Registry.
3. Pull the required Docker images.
4. Start the application using Docker Compose.
5. Verify the health of the containers and API.

Pull the images:

```bash
docker compose pull
```

Start the application:

```bash
docker compose up -d --no-build
```

Check running containers:

```bash
docker compose ps
```

Check application logs:

```bash
docker compose logs -f
```

### Health check

The backend exposes the following endpoint:

```text
/api/health
```

It verifies API availability and database connectivity.

A successful response looks like:

```json
{
  "status": "ok",
  "database": "connected",
  "message": "API accessible"
}
```

The application was successfully deployed and tested through its public HTTP endpoint.

## Getting Started

### Prerequisites

Make sure you have installed:

- Git
- Docker
- Docker Compose
- Node.js and npm
- Terraform
- AWS CLI

### Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd TaskFlow
```

### Configure environment variables

Create a `.env` file in the project root.

Example:

```dotenv
DB_ROOT_PASSWORD=your_root_password
DB_USER=taskflow_app
DB_PASSWORD=your_database_password
DB_NAME=task_manager
WEB_PORT=8080
```

Use your own secure credentials. Never commit the `.env` file.

### Start the application

```bash
docker compose up -d --build
```

Access the application at:

```text
http://localhost:8080
```

## Environment Variables

| Variable | Description |
|---|---|
| `DB_ROOT_PASSWORD` | MySQL root password |
| `DB_USER` | Application database username |
| `DB_PASSWORD` | Application database password |
| `DB_NAME` | Database name |
| `WEB_PORT` | Host port exposed by Nginx |

## Security Considerations

- Database credentials are stored in environment variables.
- The production `.env` file is not committed to Git.
- SSH access is used to connect to the EC2 instance.
- Database and backend services are not directly exposed to the public internet.
- Nginx is the public entry point for HTTP traffic.
- GitLab Deploy Token with `read_registry` permission is used to pull private container images.

## Cleanup

AWS resources can generate charges while they are running.

To avoid unnecessary costs after testing, destroy the infrastructure:

```bash
terraform destroy
```

Always verify that no billable resources remain in your AWS account.

**Note:** Destroying the infrastructure removes the provisioned AWS resources. Back up any important application data before doing so.

## What I Learned

Through this project, I gained practical experience with:

- Designing and provisioning AWS infrastructure with Terraform.
- Understanding VPC networking, subnets, routing, and gateways.
- Managing cloud resources through Infrastructure as Code.
- Containerizing multi-service applications with Docker.
- Managing container communication with Docker Compose.
- Building and publishing Docker images through GitLab CI/CD.
- Deploying a full-stack application on an AWS EC2 instance.
- Troubleshooting networking, container, and database connectivity issues.

---

**Project:** TaskFlow – DevOps & AWS Deployment  
**Focus:** Cloud Computing | DevOps | Infrastructure as Code | CI/CD | Containerization
**Author:** OUFIK Maroua