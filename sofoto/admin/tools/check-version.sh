# check project version

LATEST_GIT_TAG=$(git describe --tags --abbrev=0)
PACKAGE_VERSION=$(cat package.json | grep version | head -1 | awk -F= "{ print $2 }" | sed 's/[version:,\",]//g' | tr -d '[[:space:]]')


if [ $LATEST_GIT_TAG != v$PACKAGE_VERSION ]; then
  echo "package.json version is not matching"
  exit 1
else
  echo "package.json version is matching"
  exit 0
fi
