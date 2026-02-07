import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'view_total_sold_by_team'

  public async up() {
    this.schema.raw(
      `CREATE OR REPLACE VIEW ${this.tableName} as (
        SELECT orders.id as order_id, images.event_id as event_id, images.group, count(images.id) as total_group, users.team_id FROM orders
        INNER JOIN order_images ON order_images.order_id = orders.id
        INNER JOIN images ON order_images.image_id = images.id
        INNER JOIN users ON images.owner_id = users.id
        GROUP BY users.team_id, images.event_id, images.group
        ORDER BY orders.id, images.group, images.event_id
      )`
    )
  }

  public async down() {
    this.schema.dropView(this.tableName)
  }
}
