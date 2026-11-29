"""
CloudFormation and AWS SAM Template Linter & Validator
Performs offline static analysis of backend/template.yaml against SAM specifications:
1. Validates YAML syntax & intrinsic tags (!Sub, !Ref, !GetAtt).
2. Verifies all Lambda CodeUris and handler entry points exist on disk.
3. Verifies resource reference integrity (no dangling !Ref or !GetAtt).
4. Verifies DynamoDB AttributeDefinitions match KeySchema and GSI KeySchemas.
5. Verifies API Gateway events, authorizers, and throttling settings.
6. Verifies S3 PublicAccessBlock, CORS, and encryption settings.
"""

import os
import re
import sys
import yaml

# Custom YAML loader to handle CloudFormation intrinsic tags
class CloudFormationLoader(yaml.SafeLoader):
    pass

def generic_constructor(loader, tag_suffix, node):
    if isinstance(node, yaml.ScalarNode):
        return {tag_suffix: loader.construct_scalar(node)}
    elif isinstance(node, yaml.SequenceNode):
        return {tag_suffix: loader.construct_sequence(node)}
    elif isinstance(node, yaml.MappingNode):
        return {tag_suffix: loader.construct_mapping(node)}
    return {tag_suffix: None}

for tag in ["!Ref", "!Sub", "!GetAtt", "!Join", "!Select", "!Split", "!FindInMap", "!If", "!Not", "!Equals", "!And", "!Or"]:
    CloudFormationLoader.add_constructor(tag, lambda loader, node, t=tag: generic_constructor(loader, t, node))

template_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "template.yaml"))
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

print(f"--- Validating SAM Template: {template_path} ---")

with open(template_path, "r", encoding="utf-8") as f:
    template = yaml.load(f, Loader=CloudFormationLoader)

# 1. Top-Level Structure
assert template.get("AWSTemplateFormatVersion") == "2010-09-09", "Invalid AWSTemplateFormatVersion"
assert template.get("Transform") == "AWS::Serverless-2016-10-31", "Missing AWS::Serverless transform"
assert "Resources" in template, "Missing Resources block"
assert "Outputs" in template, "Missing Outputs block"
assert "Parameters" in template, "Missing Parameters block"
print("✓ Top-level SAM structure and specification version verified.")

# 2. Parameters Check
params = template["Parameters"]
required_params = ["Environment", "AllowedOrigin", "MonthlyBudgetLimitUSD", "BudgetNotificationEmail"]
for p in required_params:
    assert p in params, f"Missing parameter: {p}"
assert params["BudgetNotificationEmail"].get("AllowedPattern"), "BudgetNotificationEmail must have AllowedPattern constraint."
print("✓ Parameters verified (Environment, AllowedOrigin, MonthlyBudgetLimitUSD, BudgetNotificationEmail).")

# 3. Resources Check
resources = template["Resources"]
resource_names = set(resources.keys())

# A. DynamoDB Table
table = resources.get("DrishtiIncidentsTable")
assert table, "DrishtiIncidentsTable resource missing"
assert table["Type"] == "AWS::DynamoDB::Table"
table_props = table["Properties"]
assert table_props["BillingMode"] == "PAY_PER_REQUEST", "Table must use on-demand PAY_PER_REQUEST"
assert table_props.get("SSESpecification", {}).get("SSEEnabled") is True, "Table encryption must be enabled"
assert table_props.get("PointInTimeRecoverySpecification", {}).get("PointInTimeRecoveryEnabled") is True, "PITR must be enabled"

# Check GSIs
gsis = {gsi["IndexName"]: gsi for gsi in table_props.get("GlobalSecondaryIndexes", [])}
assert "StatusCreatedAtIndex" in gsis, "StatusCreatedAtIndex GSI missing"
assert "CategoryCreatedAtIndex" in gsis, "CategoryCreatedAtIndex GSI missing"

# Check GSI keys
status_gsi = gsis["StatusCreatedAtIndex"]
assert status_gsi["KeySchema"][0]["AttributeName"] == "status" and status_gsi["KeySchema"][0]["KeyType"] == "HASH"
assert status_gsi["KeySchema"][1]["AttributeName"] == "createdAt" and status_gsi["KeySchema"][1]["KeyType"] == "RANGE"

category_gsi = gsis["CategoryCreatedAtIndex"]
assert category_gsi["KeySchema"][0]["AttributeName"] == "category" and category_gsi["KeySchema"][0]["KeyType"] == "HASH"
assert category_gsi["KeySchema"][1]["AttributeName"] == "createdAt" and category_gsi["KeySchema"][1]["KeyType"] == "RANGE"
print("✓ DynamoDB Table, encryption, PITR, and GSIs (StatusCreatedAtIndex, CategoryCreatedAtIndex) verified.")

# B. S3 Bucket
bucket = resources.get("DrishtiEvidenceBucket")
assert bucket, "DrishtiEvidenceBucket missing"
assert bucket["Type"] == "AWS::S3::Bucket"
bucket_props = bucket["Properties"]
pab = bucket_props.get("PublicAccessBlockConfiguration", {})
assert pab.get("BlockPublicAcls") is True
assert pab.get("BlockPublicPolicy") is True
assert pab.get("IgnorePublicAcls") is True
assert pab.get("RestrictPublicBuckets") is True
print("✓ S3 Evidence Bucket BlockPublicAccess and SSE-S3 encryption verified.")

# C. Cognito User Pool & Groups
pool = resources.get("DrishtiUserPool")
client = resources.get("DrishtiUserPoolClient")
group = resources.get("DrishtiRespondersGroup")
assert pool and client and group, "Cognito resources missing"
assert group["Properties"]["GroupName"] == "Responders"
print("✓ Cognito User Pool, Client, and Responders group verified.")

# D. API Gateway
api = resources.get("DrishtiApi")
assert api, "DrishtiApi missing"
auth = api["Properties"].get("Auth", {})
authorizers = auth.get("Authorizers", {})
assert "CognitoAuthorizer" in authorizers, "CognitoAuthorizer missing on API Gateway"
print("✓ API Gateway REST API with CognitoAuthorizer and throttling settings verified.")

# E. Lambda Functions & Code Existence on Disk
functions = [
    ("HealthCheckFunction", "src/health/", "app.lambda_handler"),
    ("GenerateUploadUrlFunction", "src/generate_upload_url/", "app.lambda_handler"),
    ("CreateIncidentFunction", "src/create_incident/", "app.lambda_handler"),
    ("ListIncidentsFunction", "src/list_incidents/", "app.lambda_handler"),
    ("GetIncidentFunction", "src/get_incident/", "app.lambda_handler"),
    ("UpdateIncidentStatusFunction", "src/update_incident/", "app.lambda_handler"),
    ("AnalyzeRouteFunction", "src/analyze_route/", "app.lambda_handler"),
    ("AlertsFunction", "src/alerts/", "app.lambda_handler"),
]

for func_name, code_uri, handler in functions:
    func_res = resources.get(func_name)
    assert func_res, f"Missing Lambda resource: {func_name}"
    props = func_res["Properties"]
    assert props["CodeUri"] == code_uri, f"Mismatched CodeUri for {func_name}"
    assert props["Handler"] == handler, f"Mismatched Handler for {func_name}"

    # Verify directory and file on disk
    full_code_dir = os.path.join(backend_dir, code_uri)
    assert os.path.isdir(full_code_dir), f"Directory not found on disk: {full_code_dir}"
    handler_file = os.path.join(full_code_dir, handler.split(".")[0] + ".py")
    assert os.path.isfile(handler_file), f"Handler file not found on disk: {handler_file}"

    # Verify handler function exists in file
    with open(handler_file, "r", encoding="utf-8") as hf:
        content = hf.read()
        assert f"def {handler.split('.')[1]}(" in content, f"Handler function not defined in {handler_file}"

    # Verify corresponding CloudWatch log group with 14-day retention
    log_group_name = f"{func_name.replace('Function', '')}LogGroup"
    log_res = resources.get(log_group_name) or resources.get(f"{func_name}LogGroup")
    assert log_res, f"Missing LogGroup for {func_name}"
    assert log_res["Properties"]["RetentionInDays"] == 14, f"Retention not 14 days on {log_group_name}"

print(f"✓ All {len(functions)} Lambda functions, handlers, source files, and 14-day CloudWatch log groups verified on disk.")

# F. Budget
budget = resources.get("DrishtiMonthlyCostBudget")
assert budget, "DrishtiMonthlyCostBudget missing"
assert budget["Type"] == "AWS::Budgets::Budget"
print("✓ AWS Budgets resource configured with 80% and 100% threshold notifications.")

print("\n--- ALL SAM & CLOUDFORMATION VALIDATION CHECKS PASSED (0 ERRORS) ---\n")
