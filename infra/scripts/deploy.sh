#!/usr/bin/env bash
set -euo pipefail

REGION="us-east-1"
STACK_NAME="bingo-mock"
ARTIFACT_BUCKET="bingo-artifacts-duartec"
STAGE_NAME="dev"
FRONTEND_BUCKET="bingo-frontend-duartec"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TEMPLATE_SRC="${ROOT_DIR}/template.yaml"
TEMPLATE_PKG="${ROOT_DIR}/packaged.yaml"
FRONTEND_DIR="${ROOT_DIR}/../frontend"

echo "Packaging template..."
aws cloudformation package \
  --region "${REGION}" \
  --template-file "${TEMPLATE_SRC}" \
  --s3-bucket "${ARTIFACT_BUCKET}" \
  --output-template-file "${TEMPLATE_PKG}"

echo "Deploying stack ${STACK_NAME} in ${REGION}..."
aws cloudformation deploy \
  --region "${REGION}" \
  --template-file "${TEMPLATE_PKG}" \
  --stack-name "${STACK_NAME}" \
  --capabilities CAPABILITY_IAM CAPABILITY_AUTO_EXPAND \
  --parameter-overrides StageName="${STAGE_NAME}"

echo "Syncing frontend to ${FRONTEND_BUCKET}..."
aws s3 sync "${FRONTEND_DIR}/" "s3://${FRONTEND_BUCKET}" --region "${REGION}" --delete

echo "Done. Stack outputs:"
aws cloudformation describe-stacks \
  --region "${REGION}" \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs" \
  --output table
