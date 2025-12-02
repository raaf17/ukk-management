exports.up = function(knex) {
  return knex.schema.createTable('files', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('registration_id').references('id').inTable('registrations').onDelete('CASCADE');
    table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('filename', 255).notNullable();
    table.string('original_name', 255).notNullable();
    table.string('mime_type', 100);
    table.integer('size');
    table.enum('storage_provider', ['local', 'supabase', 'firebase']).defaultTo('local');
    table.text('path_or_url');
    table.timestamp('uploaded_at').defaultTo(knex.fn.now());
    
    table.index('registration_id');
    table.index('user_id');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('files');
};