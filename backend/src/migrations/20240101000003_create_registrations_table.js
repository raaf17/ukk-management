exports.up = function(knex) {
  return knex.schema.createTable('registrations', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('student_id').notNullable().references('id').inTable('students').onDelete('CASCADE');
    table.string('registration_no', 50).notNullable().unique();
    table.string('applied_program', 100);
    table.enum('status', ['pending', 'verified', 'approved', 'rejected', 'withdrawn']).defaultTo('pending');
    table.timestamp('submitted_at').defaultTo(knex.fn.now());
    table.timestamp('verified_at');
    table.uuid('processed_by').references('id').inTable('users').onDelete('SET NULL');
    table.text('verification_notes');
    table.timestamps(true, true);
    
    table.index('student_id');
    table.index('registration_no');
    table.index('status');
    table.index('submitted_at');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('registrations');
};