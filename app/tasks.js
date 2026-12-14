// Background tasks: "seed" is run by the Kubernetes Job, "cleanup" by the CronJob
const db = require('./db');

async function main(task) {
  if (task === 'seed') {
    const old = new Date(Date.now() - 48 * 3600 * 1000);
    for (const c of ['cats', 'cats', 'cats', 'dogs', 'dogs']) await db.addVote(c);
    for (const c of ['cats', 'dogs']) await db.addVote(c, old);
    console.log('Seed complete: 5 new votes and 2 old votes added');
  } else if (task === 'cleanup') {
    const hours = Number(process.env.RETENTION_HOURS || 24);
    const removed = await db.removeOlderThan(new Date(Date.now() - hours * 3600 * 1000));
    console.log(`Cleanup complete: removed ${removed} votes older than ${hours}h`);
  }
  console.log('Current votes:', JSON.stringify(await db.countVotes()));
}

main(process.argv[2]).then(() => process.exit(0), (e) => { console.error(e.message); process.exit(1); });
