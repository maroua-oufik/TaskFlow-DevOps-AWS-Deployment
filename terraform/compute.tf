resource "aws_key_pair" "taskflow" {
  key_name   = "taskflow-aws"
  public_key = file(pathexpand("~/.ssh/taskflow-aws.pub"))
}

resource "aws_instance" "taskflow" {
  ami           = "ami-0852157159f15e431"
  instance_type = "t3.micro"

  subnet_id              = aws_subnet.public.id
  vpc_security_group_ids = [aws_security_group.taskflow_web.id]

  key_name = aws_key_pair.taskflow.key_name

  tags = {
    Name    = "taskflow-ec2"
    Project = "taskflow"
  }
}