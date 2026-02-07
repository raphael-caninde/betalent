#!/bin/bash
awslocal dynamodb create-table \
   --table-name pageServerConfigsDev \
   --attribute-definitions AttributeName=url,AttributeType=S \
   --key-schema AttributeName=url,KeyType=HASH \
   --provisioned-throughput ReadCapacityUnits=1,WriteCapacityUnits=1

awslocal dynamodb create-table \
   --table-name printsDev \
   --attribute-definitions AttributeName=uuid,AttributeType=S \
   --key-schema AttributeName=uuid,KeyType=HASH \
   --provisioned-throughput ReadCapacityUnits=1,WriteCapacityUnits=1
