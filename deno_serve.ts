const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CLI Cookbook: Stretching Finite Storage via Zstandard Deduplication and Hardlink Folding — Jarether Griffward</title>
<meta name="description" content="Hands-on Linux recipes for reclaiming capacity without buying disks using Borg Zstandard compression, Btrfs compsize measurement, and jdupes hardlinking.">
<style>
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.7;max-width:740px;margin:40px auto;padding:0 20px;color:#1f2937;background:#fafafa}
header{border-bottom:1px solid #e5e7eb;padding-bottom:16px;margin-bottom:24px}
h1{font-size:1.75rem;line-height:1.3;margin:0 0 8px;color:#111827}
.meta{color:#6b7280;font-size:.92rem}
h2,h3{color:#111827;margin-top:26px}
code{background:#eef2ff;padding:2px 5px;border-radius:4px;font-size:.92em}
a{color:#1d4ed8}
footer{margin-top:40px;padding-top:16px;border-top:1px solid #e5e7eb;color:#6b7280;font-size:.9rem}
</style>
</head>
<body>
<article>
<header>
<h1>CLI Cookbook: Stretching Finite Storage via Zstandard Deduplication and Hardlink Folding</h1>
<p class="meta">By Jarether Griffward · Technical Field Notes</p>
<p><em>Hands-on Linux recipes for reclaiming capacity without buying disks using Borg Zstandard compression, Btrfs compsize measurement, and jdupes hardlinking.</em></p>
</header>
<p>Before ordering another drive chassis, measure how much redundant data currently sits across build caches, VM templates, and duplicated media staging trees. Content-defined deduplication and transparent filesystem compression routinely recover 30% to 60% of allocated blocks with zero data loss and minimal CPU overhead.</p>
<h2>Recipe 1: Measure Actual Btrfs Compression Gains</h2>
<p>Standard <code>du</code> reports uncompressed logical file sizes rather than physical extents consumed on disk. Install <code>compsize</code> and audit candidate directories using guidance from the <a href="https://wiki.archlinux.org/title/Btrfs">Arch Linux Btrfs wiki</a>:</p>
<p>\`\`\`bash</p>
<p>sudo compsize /srv/datasets</p>
<p>sudo btrfs filesystem defragment -r -czstd /srv/datasets</p>
<p>\`\`\`</p>
<p>Enabling <code>compress=zstd:3</code> in <code>/etc/fstab</code> compresses new writes automatically while skipping incompressible media like JPEG, FLAC, or MKV streams after quick entropy probes.</p>
<h2>Recipe 2: Collapse Duplicate Files with jdupes</h2>
<p>When multiple project checkouts hold identical large artifacts on the same partition, fold identical files into shared hardlinks safely:</p>
<p>\`\`\`bash</p>
<p>jdupes -r -L /srv/media-staging</p>
<p>\`\`\`</p>
<p>Remember that hardlinks share a single underlying inode—editing one linked file mutates every sibling unless your toolchain breaks links on write. For copy-on-write safety without shared-mutation risk, pass <code>-B</code> on Btrfs or ZFS (<code>FIDEDUPERANGE</code> ioctl) to clone physical extents instead.</p>
<h2>Recipe 3: Switch Flat Archives to Borg Chunking</h2>
<p>Repeated tarballs holding slightly modified database dumps waste gigabytes per nightly run. Storing them inside <a href="https://borgbackup.readthedocs.io/en/stable/usage/create.html">BorgBackup repositories</a> with <code>--compression auto,zstd,6</code> deduplicates identical variable-length chunks across years of versions, while <a href="https://www.gnu.org/software/tar/manual/tar.html">GNU tar</a> remains best reserved for portable single-snapshot exports.</p>
<h2>Auditing Before Purging Old Caches</h2>
<p>Do not overlook stale container overlay layers (<code>/var/lib/docker</code>), orphaned <code>systemd-coredump</code> archives, or uncompacted SQLite write-ahead logs that quietly consume tens of gigabytes on workstation SSDs. Pairing weekly <code>ncdu</code> scans with automated retention timers keeps active pools balanced cleanly without hardware spend. Always run dry-run flags (<code>jdupes -n</code> or <code>borg prune --dry-run</code>) and verify recent offline snapshots exist before committing bulk deduplication passes across production directories, ensuring broken symlinks or hardlink assumptions never break downstream build scripts. Applying these <a href="https://sq-quark.com/guide/kuorong-free">no-cost capacity optimization tactics</a> buys months of operational runway before physical disk upgrades become unavoidable, all while preserving verifiable bit-for-bit integrity across backup snapshots.</p>
<footer><p>Jarether Griffward squeezes maximum archival density out of constrained homelab and edge storage nodes. His toolkits combine filesystem compression with content-defined chunking.</p></footer>
</article>
</body>
</html>
`;
Deno.serve(() => new Response(HTML, { headers: { "content-type": "text/html; charset=utf-8" } }));
