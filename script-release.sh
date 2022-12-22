#! /bin/bash

getFileName() {
  if [ $# != 1 ]; then
    echo "ERROR: No argument."
    return 1
  fi

  if test $1 = "dev"; then
    CONFIG_FILE="clasp.dev.json";
    ENV_FILE="dev.env.js";
  elif test $1 = "stg"; then
    CONFIG_FILE="clasp.stg.json";
    ENV_FILE="stg.env.js";
  elif test $1 = "prod"; then
    CONFIG_FILE="clasp.prod.json";
    ENV_FILE="prod.env.js";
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
  rm "./config/env.js"

  cp "./config/${CONFIG_FILE}" .clasp.json
  cp "./config/${ENV_FILE}" "./config/env.js"

echo ${ENV_FILE}
return

  yarn build
  yarn clasp login
  yarn clasp push
  yarn clasp logout
  echo "Finished release"
fi
