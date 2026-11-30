# Run this file instead of manually running it all the time in the terminal
# bash reset_db.sh

# need to clear the "link/dimiss" deck again before run:
# mysql -u root welink -e "DELETE FROM friends;"

mysql -u root -e "DROP DATABASE IF EXISTS welink; CREATE DATABASE welink;"
mysql -u root welink < database.sql
mysql -u root welink < profile/hobbies_seed.sql
mysql -u root welink < profile/courses_seed.sql
mysql -u root welink < dev_seed.sql