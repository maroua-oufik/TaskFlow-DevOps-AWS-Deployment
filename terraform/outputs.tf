output "vpc_id" {
  description = "TaskFlow VPC ID"
  value       = aws_vpc.taskflow.id
}

output "vpc_cidr" {
  description = "TaskFlow VPC CIDR block"
  value       = aws_vpc.taskflow.cidr_block
}

output "vpc_arn" {
  description = "TaskFlow VPC ARN"
  value       = aws_vpc.taskflow.arn
}
