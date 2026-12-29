// A null value switches that filter off.
export async function findLocalities(db, { city, search }) {
  const result = await db.query(
    `SELECT id, city, name
     FROM localities
     WHERE ($1::text IS NULL OR city = $1)
       AND ($2::text IS NULL OR strpos(lower(name), lower($2)) > 0)
     ORDER BY city, name`,
    [city, search],
  );
  return result.rows;
}

export async function findProfileLocalities(db, userId) {
  const result = await db.query(
    `SELECT l.id, l.city, l.name
     FROM profile_localities pl
     JOIN localities l ON l.id = pl.locality_id
     WHERE pl.user_id = $1
     ORDER BY l.name`,
    [userId],
  );
  return result.rows;
}