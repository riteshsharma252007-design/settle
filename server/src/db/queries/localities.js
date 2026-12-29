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