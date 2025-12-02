exports.up = function(knex) {
  return knex.schema.createTable('sessions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('name', 255).notNullable();
    table.date('date').notNullable();
    table.time('start_time').notNullable();
    table.time('end_time').notNullable();
    table.uuid('room_id').references('id').inTable('rooms').onDelete('SET NULL');
    table.integer('capacity');
    table.text('notes');
    table.uuid('created_by').references('id').inTable('users').onDelete('SET NULL');
    table.timestamps(true, true);
    
    table.index('date');
    table.index('room_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('sessions');
};