#!/bin/bash
set -e
cd "$(dirname "$0")"

if [ -f "$HOME/mysqlpass.txt" ]; then
    # Server (fall2026-comp307-group16)
    DB_PASS=$(grep -oE '[^:[:space:]]+$' "$HOME/mysqlpass.txt" | tail -n 1)
    MYSQL_CMD="mysql -u cs307-user -p$DB_PASS comp-307-db"

<<<<<<< HEAD
    # Drop all tables inside comp-307-db safely without dropping the DB itself
    TABLES=$($MYSQL_CMD -N -e "SHOW TABLES;" | tr '\n' ',' | sed 's/,$//')
    if [ -n "$TABLES" ]; then
        $MYSQL_CMD -e "SET FOREIGN_KEY_CHECKS = 0; DROP TABLE IF EXISTS $TABLES; SET FOREIGN_KEY_CHECKS = 1;"
    fi
else
    # Local Mac
    mysql -u root -e "DROP DATABASE IF EXISTS welink; CREATE DATABASE welink;"
    MYSQL_CMD="mysql -u root welink"
fi

$MYSQL_CMD < database.sql
$MYSQL_CMD < profile/hobbies_seed.sql
$MYSQL_CMD < profile/courses_seed.sql
$MYSQL_CMD < dev_seed.sql

=======
mysql -h 127.0.0.1 -u root -e "DROP DATABASE IF EXISTS welink; CREATE DATABASE welink;"
mysql -h 127.0.0.1 -u root welink < database.sql
mysql -h 127.0.0.1 -u root welink < profile/hobbies_seed.sql
mysql -h 127.0.0.1 -u root welink < profile/courses_seed.sql
mysql -h 127.0.0.1 -u root welink < dev_seed.sql

>>>>>>> monique
echo "Database reset complete!"
