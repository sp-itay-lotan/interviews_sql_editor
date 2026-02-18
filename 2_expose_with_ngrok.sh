#!/bin/bash
set -ex

FOLDER_OF_CURRENT_SCRIPT="$(dirname "$0")"
cd ${FOLDER_OF_CURRENT_SCRIPT}

~/ngrok http 3011