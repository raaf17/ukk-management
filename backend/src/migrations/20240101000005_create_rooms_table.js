exports.up = function(knex) {
  return knex.schema.createTable('rooms', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('name', 100).notNullable();
    table.string('location', 255);
    table.integer('capacity');
    table.text('notes');
    table.timestamps(true, true);
    
    table.index('name');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('rooms');
};