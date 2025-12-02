exports.up = function(knex) {
  return knex.schema.createTable('audit_logs', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('action', 100).notNullable();
    table.string('resource_type', 50).notNullable();
    table.uuid('resource_id');
    table.uuid('performed_by').references('id').inTable('users').onDelete('SET NULL');
    table.jsonb('meta');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    
    table.index('resource_type');
    table.index('performed_by');
    table.index('created_at');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('audit_logs');
};