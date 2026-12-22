#!/bin/sh
set -e

echo "Starting Xvfb..."

Xvfb :99 -screen 0 1280x1024x24 -nolisten tcp &
XVFB_PID=$!

export DISPLAY=:99

echo "Starting Consumer..."

java -cp @/app/jib-classpath-file @/app/jib-main-class-file

