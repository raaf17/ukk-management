exports.up = function(knex) {
  return knex.schema.createTable('schedules', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('session_id').notNullable().references('id').inTable('sessions').onDelete('CASCADE');
    table.uuid('registration_id').notNullable().references('id').inTable('registrations').onDelete('CASCADE');
    table.string('seat_no', 10);
    table.text('qr_code');
    table.string('status', 50).defaultTo('scheduled');
    table.timestamps(true, true);
    
    table.unique(['session_id', 'registration_id']);
    table.index('session_id');
    table.index('registration_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('schedules');
};