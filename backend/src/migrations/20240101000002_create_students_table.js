exports.up = function(knex) {
  return knex.schema.createTable('students', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('nisn', 20).unique();
    table.string('school_name', 255);
    table.string('major', 100);
    table.date('birth_date');
    table.text('address');
    table.timestamps(true, true);
    
    table.index('user_id');
    table.index('nisn');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('students');
};