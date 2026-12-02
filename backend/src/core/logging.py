"""Structured logging and telemetry using AWS Lambda Powertools."""

import os

from aws_lambda_powertools import Logger, Metrics, Tracer

service_name = os.getenv("POWERTOOLS_SERVICE_NAME", "invoiceindex-backend")
log_level = os.getenv("LOG_LEVEL", "INFO")

# Initialize shared powertools instances
logger = Logger(service=service_name, level=log_level)
tracer = Tracer(service=service_name)
metrics = Metrics(namespace="InvoiceIndex", service=service_name)

__all__ = ["logger", "tracer", "metrics"]
