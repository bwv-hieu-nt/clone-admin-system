#! /bin/bash

getFileName() {
  if [ $# != 1 ]; then
    echo "ERROR: No argument."
    return 1
  fi

  if test $1 = "common-dev"; then
    CONFIG_FILE="clasp.common-dev.json"
  elif test $1 = "common-stg"; then
    CONFIG_FILE="clasp.common-stg.json"
  elif test $1 = "common-prod"; then
    CONFIG_FILE="clasp.common-prod.json"
  elif test $1 = "hr-stg"; then
    CONFIG_FILE="clasp.hr-stg.json"
  elif test $1 = "hr-prod"; then
    CONFIG_FILE="clasp.hr-prod.json"
  else
    echo "ERROR: Wrong parameter!!"
    return 1
  fi

  return 0
}

cd $(dirname $0)

getFileName $1

if test $? -eq 0; then
  echo "Start to release ...."

  rm .clasp.json
  cp "./config/${CONFIG_FILE}" .clasp.json

  yarn build
  yarn clasp login
  yarn clasp push
  yarn clasp logout
  echo "Finished release"
fi
