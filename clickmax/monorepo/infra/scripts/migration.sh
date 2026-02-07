CONFIG_FILE="migration.json"
CONFIG_COUNT=$(jq length "$CONFIG_FILE")
echo "Found $CONFIG_COUNT databases to migrate"

for i in $(seq 0 $((CONFIG_COUNT - 1))); do

  # Extract configuration values
  SOURCE_SCHEMA=$(jq -r ".[$i].SOURCE_SCHEMA" "$CONFIG_FILE")
  SOURCE_URL=$(jq -r ".[$i].SOURCE_URL" "$CONFIG_FILE")
  TARGET_SCHEMA=$(jq -r ".[$i].TARGET_SCHEMA" "$CONFIG_FILE")
  TARGET_URL=$(jq -r ".[$i].TARGET_URL" "$CONFIG_FILE")

  echo
  echo "-------------------"
  echo
  echo "Migrating $TARGET_SCHEMA"
  echo
  echo

  TABLES=$(psql $SOURCE_URL -t -c "
  SELECT table_name
  FROM information_schema.tables
  WHERE table_schema = '$SOURCE_SCHEMA'
  AND table_type = 'BASE TABLE'
  ORDER BY table_name;
" | xargs)

  if [ -z "$TABLES" ]; then
    echo "No tables found in source schema '$SOURCE_SCHEMA'"
    continue
  fi

  echo "($TABLES)"

  for TABLE in $TABLES; do

    # Get the columns for the current table
    COLUMNS=$(
      psql $TARGET_URL -t -c "
          SELECT string_agg('\"' || column_name || '\"', ', ' ORDER BY ordinal_position)
          FROM information_schema.columns
          WHERE table_schema = '$TARGET_SCHEMA' AND table_name = '$TABLE';
        "
    )

    if [ -z "$(echo $COLUMNS | xargs)" ]; then
      echo "No columns found for $TARGET_SCHEMA.$TABLE. Skipping."
      continue
    fi

    echo "$TARGET_SCHEMA.$TABLE ($COLUMNS)"
    echo "$(psql $SOURCE_URL -t -c "SELECT COUNT(*) FROM $SOURCE_SCHEMA.\"$TABLE\";") rows to migrate"
    echo

    # Construct the COPY command
    COPY_OUT_COMMAND="\COPY \"$SOURCE_SCHEMA\".\"$TABLE\" ($COLUMNS) TO STDOUT"
    COPY_IN_COMMAND="\COPY \"$TARGET_SCHEMA\".\"$TABLE\" ($COLUMNS) FROM STDIN"

    psql $SOURCE_URL -c "$COPY_OUT_COMMAND" | psql $TARGET_URL -c "$COPY_IN_COMMAND"

    echo
    echo "✓ Migrated $TABLE"
    echo
    echo
  done
done
