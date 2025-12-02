exports.up = function(knex) {
  return knex.schema.createTable('announcements', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('title', 255).notNullable();
    table.text('body').notNullable();
    table.boolean('is_published').defaultTo(false);
    table.timestamp('published_at');
    table.uuid('created_by').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.timestamps(true, true);
    
    table.index('is_published');
    table.index('created_by');
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('announcements');
};