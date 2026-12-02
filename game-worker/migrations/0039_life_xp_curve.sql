-- Thresholds reflect the life curve for this release. Stored experience remains untouched.
WITH totals AS (
  SELECT c.user_id, SUM((SELECT COUNT(*) FROM json_each('[40,80,120,161,202,244,287,331,376,422,470,520,572,626,682,740,800,863,929,998,1106,1219,1337,1461,1590,1725,1866,2014,2168,2329,2497,2672,2855,3046,3245,3452,3667,3891,4124,4366,4702,5051,5413,5789,6179,6583,7001,7435,7884,8348,8828,9324,9837,10367,10913,11477,12059,12659,13277,13914,14734,15578,16447,17341,18260,19205,20176,21174,22199,23251,24331,25439,26576,27742,28937,30162,31417,32703,34020,35368,36748,38160,39605,41083,42594,44139,45718,47332,48981,50665,52385,54141,55934,57764,59631,61536,63479,65461,67482,69542]') lv WHERE lv.value <= xp.value)) AS levels,
    SUM(xp.value) AS xp_sum, json_group_object(xp.key,
      CASE WHEN xp.value >= 69542 AND xp.value < 75670
        THEN COALESCE(NULLIF(json_extract(c.life, '$.lx.t100.' || xp.key), 0), unixepoch() * 1000)
        ELSE json_extract(c.life, '$.lx.t100.' || xp.key) END) AS dates
  FROM characters c, json_each(CASE WHEN json_valid(c.life) THEN json_extract(c.life, '$.lx.xp') END) xp
  WHERE xp.key IN ('fish','wood','mine','farm','furn','acc','cook') AND xp.type IN ('integer','real')
  GROUP BY c.user_id
)
UPDATE characters
SET life = json_set(characters.life, '$.lx.s', totals.levels, '$.lx.t', totals.xp_sum,
  '$.lx.t100', json_patch(COALESCE(json_extract(characters.life, '$.lx.t100'), '{}'), totals.dates)), ver = ver + 1
FROM totals WHERE characters.user_id = totals.user_id;
