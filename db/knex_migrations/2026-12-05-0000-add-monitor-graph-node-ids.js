exports.up = async (knex) => {
    await knex.schema.alterTable("monitor", (table) => {
        table.text("graph_node_ids", "longtext");
    });
};

exports.down = async (knex) => {
    await knex.schema.alterTable("monitor", (table) => {
        table.dropColumn("graph_node_ids");
    });
};
