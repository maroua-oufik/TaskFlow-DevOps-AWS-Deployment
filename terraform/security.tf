resource "aws_security_group" "taskflow_web" {
  name        = "taskflow-web-sg"
  description = "Security group for TaskFlow web server"
  vpc_id      = aws_vpc.taskflow.id

  egress = []

  tags = {
    Name    = "taskflow-web-sg"
    Project = "taskflow"
  }
}

resource "aws_vpc_security_group_ingress_rule" "ssh" {
  security_group_id = aws_security_group.taskflow_web.id

  description = "Allow SSH from my personal IP"
  ip_protocol = "tcp"
  from_port   = 22
  to_port     = 22

  cidr_ipv4 = "0.0.0.0/0"
}

resource "aws_vpc_security_group_ingress_rule" "http" {
  security_group_id = aws_security_group.taskflow_web.id

  description = "Allow HTTP traffic"
  ip_protocol = "tcp"
  from_port   = 80
  to_port     = 80

  cidr_ipv4 = "0.0.0.0/0"
}

resource "aws_vpc_security_group_ingress_rule" "https" {
  security_group_id = aws_security_group.taskflow_web.id

  description = "Allow HTTPS traffic"
  ip_protocol = "tcp"
  from_port   = 443
  to_port     = 443

  cidr_ipv4 = "0.0.0.0/0"
}

resource "aws_vpc_security_group_egress_rule" "http" {
  security_group_id = aws_security_group.taskflow_web.id

  description = "Allow HTTP tarffic"
  ip_protocol = "tcp"
  from_port   = 80
  to_port     = 80

  cidr_ipv4 = "0.0.0.0/0"
}

resource "aws_vpc_security_group_egress_rule" "https" {
  security_group_id = aws_security_group.taskflow_web.id

  description = "Allow HTTPS tarffic"
  ip_protocol = "tcp"
  from_port   = 443
  to_port     = 443

  cidr_ipv4 = "0.0.0.0/0"
}

resource "aws_vpc_security_group_egress_rule" "dns_udp" {
  security_group_id = aws_security_group.taskflow_web.id

  description = "Allow UDP traffic"
  ip_protocol = "udp"
  from_port   = 53
  to_port     = 53

  cidr_ipv4 = "0.0.0.0/0"
}

resource "aws_vpc_security_group_egress_rule" "dns_tcp" {
  security_group_id = aws_security_group.taskflow_web.id

  description = "Allow TCP traffic"
  ip_protocol = "tcp"
  from_port   = 53
  to_port     = 53

  cidr_ipv4 = "0.0.0.0/0"
}
