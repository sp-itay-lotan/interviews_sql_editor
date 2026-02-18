#!/bin/bash
set -ex

FOLDER_OF_CURRENT_SCRIPT="$(dirname "$0")"
cd ${FOLDER_OF_CURRENT_SCRIPT}


cd ./client_and_server/
SERVER_PORT=3011 node server.js
