// RHCSA (EX200) curriculum data.
// Source of truth for objectives: https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam
// Objectives fetched/confirmed 2026-08-05. Target: RHEL 10 (per official EX200 page).
//
// NOTE: This is the scaffold deliverable — only the first 3 categories below have a
// fleshed-out lesson. Remaining categories are stubbed (lessons: []) so the nav/locking
// structure is visible, but they render as "content coming soon" and are excluded from
// unlock-gating until real lessons are added.

const SOURCE_EX200 = {
  label: 'Red Hat EX200 Exam Objectives',
  url: 'https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam',
}

export const rhcsaTrack = {
  id: 'rhcsa',
  title: 'RHCSA',
  fullName: 'Red Hat Certified System Administrator (EX200)',
  rhelVersion: 'RHEL 10',
  source: SOURCE_EX200,
  categories: [
    {
      id: 'essential-tools',
      title: 'Essential Tools',
      objectiveGroup: 'Understand and Use Essential Tools',
      lessons: [
        {
          id: 'essential-tools-permissions',
          title: 'Standard ugo/rwx Permissions',
          objectiveRef: 'List, set, and change standard ugo/rwx permissions',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `Every file and directory on a RHEL system has an owner (user), a group, and a
set of permissions for three classes: the owning user (u), the owning group (g), and
everyone else (o, "other"). Each class can have read (r), write (w), and execute (x)
permissions.

For a regular file: r lets you view contents, w lets you modify/truncate it, x lets you
execute it as a program or script.

For a directory: r lets you list its contents (ls), w lets you create/delete/rename entries
inside it, x lets you cd into it or traverse it in a path (and is required to access
anything inside, even if r is absent).

Permissions display as a 10-character string from ls -l, e.g. -rwxr-xr--:
- position 1: file type (- regular, d directory, l symlink, etc.)
- positions 2-4: owner (rwx)
- positions 5-7: group (r-x)
- positions 8-10: other (r--)

You can set permissions symbolically (chmod u+x file, chmod g-w,o-rwx file) or with an
octal mode (chmod 750 file — read+write+execute owner, read+execute group, nothing for
other: 7=rwx, 5=r-x, 0=---). On the exam, octal mode is usually faster once you're fluent
with the r=4/w=2/x=1 bit values.

Ownership is separate from permissions: chown changes the owning user (and optionally
group with user:group syntax), chgrp changes just the group.`,
          commandReference: [
            { cmd: 'ls -l file', desc: 'Show permissions, owner, and group for a file' },
            { cmd: 'chmod 750 file', desc: 'Set octal mode: owner rwx, group r-x, other none' },
            { cmd: 'chmod u+x,g-w file', desc: 'Symbolically add execute for owner, remove write for group' },
            { cmd: 'chmod -R 640 dir/', desc: 'Recursively apply mode to a directory tree' },
            { cmd: 'chown alice file', desc: 'Change owning user to alice' },
            { cmd: 'chown alice:devs file', desc: 'Change owning user to alice and group to devs' },
            { cmd: 'chgrp devs file', desc: 'Change owning group to devs' },
            { cmd: 'umask', desc: 'Show/set the default permission mask for newly created files' },
          ],
          simDrill: {
            scenario:
              'You have a script named deploy.sh owned by you. Give yourself (owner) full permissions, ' +
              'the group read+execute, and remove all permissions for others — in a single command using octal notation.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^chmod\\s+750\\s+deploy\\.sh$'],
                hint: 'Octal: owner=7 (rwx), group=5 (r-x), other=0 (---). Syntax: chmod <mode> <file>',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your Rocky/AlmaLinux VM, create a file: touch ~/permtest.sh\n' +
              '2. Set its permissions so the owner has rwx, the group has r-x, and others have no access.\n' +
              '3. Run: stat -c "%a %U" ~/permtest.sh\n' +
              '4. Paste the output below.',
            verifyCommand: 'stat -c "%a %U" ~/permtest.sh',
            expectedPattern: '^750 \\S+$',
            expectedPatternDesc: 'Mode should be 750, followed by your username',
          },
          quiz: {
            mcq: [
              {
                question: 'Which chmod command grants the owner read/write, the group read-only, and removes all access for others?',
                options: ['chmod 640 file', 'chmod 764 file', 'chmod 460 file', 'chmod 604 file'],
                answerIndex: 0,
                explanation: '6=rw-, 4=r--, 0=---, matching owner=rw, group=r, other=none.',
              },
              {
                question: 'What does execute (x) permission mean on a directory?',
                options: [
                  'It allows running any file inside as a script',
                  'It allows traversing into the directory / accessing entries by exact name',
                  'It allows deleting the directory',
                  'It has no effect on directories',
                ],
                answerIndex: 1,
                explanation: 'x on a directory permits cd/traversal and access to known entries; r is needed to list contents.',
              },
            ],
            shortAnswer: [
              {
                question: 'What single command changes both the owning user to "bob" and the owning group to "ops" for file report.txt?',
                modelAnswer: 'chown bob:ops report.txt',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'users-groups',
      title: 'Users & Groups',
      objectiveGroup: 'Manage Users and Groups',
      lessons: [
        {
          id: 'users-groups-local-accounts',
          title: 'Local User Account Management',
          objectiveRef: 'Create, delete, and modify local user accounts',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `RHEL manages local users and groups through a handful of tools that all read/write
/etc/passwd, /etc/shadow, /etc/group, and /etc/gshadow.

useradd creates an account. Without options it uses system defaults (from
/etc/default/useradd and /etc/login.defs) for the home directory, shell, and UID range.
Common options: -m (create home directory — often needed since some defaults skip it),
-s (login shell), -G (supplementary groups), -c (comment/full name), -u (specific UID).

usermod modifies an existing account: -aG (append to supplementary groups — always use
-a with -G, or you'll wipe out existing group memberships), -L/-U (lock/unlock password),
-s (change shell), -d -m (move home directory).

userdel removes an account; -r also removes the home directory and mail spool.

passwd sets or changes a password interactively; chage controls password aging
(expiration, warning period, minimum/maximum days between changes).

Groups follow the same pattern: groupadd, groupmod, groupdel.

Every user has a primary group (in /etc/passwd) and zero or more supplementary groups
(in /etc/group). RHEL's default is "user private groups" — useradd creates a new group
matching the username as the primary group unless told otherwise.`,
          commandReference: [
            { cmd: 'useradd -m -s /bin/bash alice', desc: 'Create user alice with a home dir and bash shell' },
            { cmd: 'usermod -aG wheel alice', desc: 'Append alice to the wheel (sudo) group without removing existing groups' },
            { cmd: 'userdel -r alice', desc: 'Delete user alice and remove their home directory' },
            { cmd: 'passwd alice', desc: 'Set/change alice\'s password interactively' },
            { cmd: 'chage -M 90 -W 7 alice', desc: 'Password expires every 90 days, warn 7 days before' },
            { cmd: 'id alice', desc: 'Show alice\'s UID, GID, and group memberships' },
            { cmd: 'groupadd devs', desc: 'Create a new group named devs' },
            { cmd: 'usermod -L alice / usermod -U alice', desc: 'Lock / unlock alice\'s password' },
          ],
          simDrill: {
            scenario:
              'Create a new user named "carol" with /bin/bash as her login shell and a home directory ' +
              'created automatically.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: [
                  '^useradd\\s+(-m\\s+-s\\s+/bin/bash|-s\\s+/bin/bash\\s+-m)\\s+carol$',
                ],
                hint: 'You need both -m (make home dir) and -s /bin/bash (shell), then the username.',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your VM, create a user "labtest" with a home directory and bash shell.\n' +
              '2. Add labtest to a new supplementary group called "auditors" (create the group first).\n' +
              '3. Run: id labtest\n' +
              '4. Paste the output below.',
            verifyCommand: 'id labtest',
            expectedPattern: 'groups=.*\\bauditors\\b',
            expectedPatternDesc: 'Output should list "auditors" among labtest\'s groups',
          },
          quiz: {
            mcq: [
              {
                question: 'Why should -a always be used alongside -G in usermod?',
                options: [
                  'It aligns output formatting',
                  'Without -a, -G replaces all existing supplementary group memberships',
                  '-a is required for the command to run at all',
                  'It has no real effect, just a convention',
                ],
                answerIndex: 1,
                explanation: 'usermod -G alone overwrites the full supplementary group list; -a appends instead.',
              },
              {
                question: 'Which file stores the encrypted password hashes for local users?',
                options: ['/etc/passwd', '/etc/shadow', '/etc/group', '/etc/login.defs'],
                answerIndex: 1,
                explanation: '/etc/passwd holds account metadata (no hashes); /etc/shadow holds the hashes and aging data.',
              },
            ],
            shortAnswer: [
              {
                question: 'What command deletes user "temp" along with their home directory and mail spool?',
                modelAnswer: 'userdel -r temp',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'local-storage',
      title: 'Local Storage',
      objectiveGroup: 'Configure Local Storage',
      lessons: [
        {
          id: 'local-storage-lvm',
          title: 'LVM: Physical Volumes, Volume Groups, Logical Volumes',
          objectiveRef:
            'Create and remove physical volumes; assign physical volumes to volume groups; create and delete logical volumes',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `LVM (Logical Volume Manager) adds a flexible layer between raw disks/partitions and
filesystems, letting you resize storage without unmounting or repartitioning.

The stack has three layers:
1. Physical Volume (PV) — a disk or partition initialized for LVM use (pvcreate).
2. Volume Group (VG) — a pool combining one or more PVs into a single storage pool
   (vgcreate). Its capacity is the sum of its PVs, divided into fixed-size "extents."
3. Logical Volume (LV) — a virtual block device carved out of a VG's free space
   (lvcreate). You put a filesystem on the LV, not on the PV or VG directly.

Typical flow for a new disk /dev/sdb:
1. Partition it (or use the whole disk) and set the partition type to "Linux LVM" if
   using a partition — with GPT, parted or gdisk with type code 8e00.
2. pvcreate /dev/sdb1 — initialize as a PV.
3. vgcreate vg_data /dev/sdb1 — create a VG (add more PVs later with vgextend).
4. lvcreate -n lv_app -L 10G vg_data — carve out a 10 GiB LV.
5. mkfs.xfs /dev/vg_data/lv_app — put a filesystem on it.
6. Mount it (and add to /etc/fstab by UUID for persistence across reboots).

To grow an LV later: lvextend -L +5G /dev/vg_data/lv_app, then grow the filesystem
in place (xfs_growfs for XFS — cannot shrink; resize2fs for ext4 — can grow or shrink).

Removal goes in reverse: unmount, lvremove, vgremove, pvremove.`,
          commandReference: [
            { cmd: 'pvcreate /dev/sdb1', desc: 'Initialize a partition/disk as a physical volume' },
            { cmd: 'pvs / pvdisplay', desc: 'List / show detail on physical volumes' },
            { cmd: 'vgcreate vg_data /dev/sdb1', desc: 'Create a volume group from one or more PVs' },
            { cmd: 'vgextend vg_data /dev/sdc1', desc: 'Add another PV to an existing VG' },
            { cmd: 'lvcreate -n lv_app -L 10G vg_data', desc: 'Create a 10 GiB logical volume in vg_data' },
            { cmd: 'lvextend -L +5G /dev/vg_data/lv_app', desc: 'Grow a logical volume by 5 GiB' },
            { cmd: 'xfs_growfs /mount/point', desc: 'Grow an XFS filesystem to fill its (extended) LV' },
            { cmd: 'resize2fs /dev/vg_data/lv_app', desc: 'Grow (or shrink, if unmounted) an ext4 filesystem' },
            { cmd: 'lvremove /dev/vg_data/lv_app', desc: 'Delete a logical volume (unmount first)' },
          ],
          simDrill: {
            scenario:
              'You initialized /dev/sdb1 as a physical volume and now need to create a volume group ' +
              'named "vg_backup" using it.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^vgcreate\\s+vg_backup\\s+/dev/sdb1$'],
                hint: 'Syntax: vgcreate <vg-name> <pv-device> [<pv-device>...]',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your VM, attach or identify a spare disk/partition (a free virtual disk in Proxmox works well — do NOT use one with existing data).\n' +
              '2. Create a PV, then a VG named "vg_lab", then a 2G LV named "lv_lab" inside it.\n' +
              '3. Format lv_lab as XFS and mount it (a temporary mount point is fine).\n' +
              '4. Run: lvs vg_lab/lv_lab\n' +
              '5. Paste the output below.',
            verifyCommand: 'lvs vg_lab/lv_lab',
            expectedPattern: 'lv_lab\\s+vg_lab',
            expectedPatternDesc: 'Output should show lv_lab under VG vg_lab with a size near 2.00g',
          },
          quiz: {
            mcq: [
              {
                question: 'Where does a filesystem actually get created in the LVM stack?',
                options: [
                  'Directly on the physical volume',
                  'Directly on the volume group',
                  'On the logical volume',
                  'On the partition table',
                ],
                answerIndex: 2,
                explanation: 'PVs and VGs are pooling/management layers; the LV is the block device you format and mount.',
              },
              {
                question: 'Which command grows an XFS filesystem after the underlying LV has been extended?',
                options: ['resize2fs', 'xfs_growfs', 'lvextend', 'fsadm shrink'],
                answerIndex: 1,
                explanation: 'xfs_growfs grows XFS in place; resize2fs is for ext-family filesystems. XFS cannot be shrunk.',
              },
            ],
            shortAnswer: [
              {
                question: 'What is the correct order of commands to remove a logical volume, its volume group, and its physical volume?',
                modelAnswer: 'umount the filesystem, then: lvremove, vgremove, pvremove (in that order)',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'manage-software',
      title: 'Manage Software',
      objectiveGroup: 'Manage Software',
      lessons: [
        {
          id: 'manage-software-dnf-flatpak',
          title: 'Packages with DNF, RPM, and Flatpak',
          objectiveRef:
            'Configure access to RPM/Flatpak repositories; install and remove RPM and Flatpak software packages',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `RHEL uses DNF (the successor to YUM) as the front-end for installing, updating, and
removing RPM packages, resolving dependencies against configured repositories. RPM itself is the
lower-level package format/tool — DNF calls into it but also handles dependency resolution, which
plain rpm does not.

Repositories are defined as .repo files in /etc/yum.repos.d/, each with a [section], a baseurl or
metalink, and enabled=1/0. You can also manage repos with dnf config-manager --add-repo <url> or
--set-enabled/--set-disabled <repoid>. On a registered RHEL system, repos are typically served from
Red Hat's Content Delivery Network (CDN) via subscription-manager; on Rocky/AlmaLinux, repos point
to the distro's own mirrors instead — same dnf workflow either way for exam purposes.

Common DNF operations: dnf install <pkg>, dnf remove <pkg>, dnf update (or upgrade) for everything
or a specific package, dnf search <term>, dnf info <pkg>, dnf list installed, dnf history (to review
and even undo past transactions with dnf history undo <id>). dnf groupinstall installs a package
group (e.g. "Development Tools").

Flatpak is a separate, sandboxed application packaging format layered on top of the OS — common for
desktop apps, less so for server packages, but it's explicitly in the RHCSA objectives. You add a
Flatpak remote (repository) with flatpak remote-add, then install/remove with flatpak install /
flatpak uninstall, referencing the remote and application ID. Flathub is the most common public
remote, but Red Hat also exposes its own Flatpak content.

rpm itself is still useful directly for inspection: rpm -qa lists all installed packages, rpm -qi
<pkg> shows package info, rpm -ql <pkg> lists files owned by a package, and rpm -qf <path> reverses
that (which package owns this file). rpm -V verifies installed files against the package database
(useful for spotting tampered or modified files).`,
          commandReference: [
            { cmd: 'dnf install httpd', desc: 'Install a package (and its dependencies)' },
            { cmd: 'dnf remove httpd', desc: 'Remove a package' },
            { cmd: 'dnf update', desc: 'Update all installed packages' },
            { cmd: 'dnf list installed | grep httpd', desc: 'Check whether a package is installed' },
            { cmd: 'dnf config-manager --add-repo <url>', desc: 'Add a new repo from a URL' },
            { cmd: 'dnf config-manager --set-disabled <repoid>', desc: 'Disable a configured repo' },
            { cmd: 'flatpak remote-add --if-not-exists flathub <url>', desc: 'Add a Flatpak remote' },
            { cmd: 'flatpak install flathub org.example.App', desc: 'Install a Flatpak app from a remote' },
            { cmd: 'flatpak uninstall org.example.App', desc: 'Remove a Flatpak app' },
            { cmd: 'rpm -qi httpd', desc: 'Show detailed info for an installed package' },
            { cmd: 'rpm -qf /etc/httpd/conf/httpd.conf', desc: 'Find which package owns a file' },
          ],
          simDrill: {
            scenario: 'Install the "httpd" package using DNF.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^dnf\\s+(-y\\s+)?install\\s+httpd$'],
                hint: 'Syntax: dnf install <package>',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your VM, install a small package you don\'t already have, e.g.: sudo dnf install -y tree\n' +
              '2. Confirm it is installed and see what files it owns.\n' +
              '3. Run: rpm -q tree\n' +
              '4. Paste the output below.',
            verifyCommand: 'rpm -q tree',
            expectedPattern: '^tree-\\S+',
            expectedPatternDesc: 'Output should start with "tree-" followed by a version string (not "package tree is not installed")',
          },
          quiz: {
            mcq: [
              {
                question: 'What does DNF add on top of plain RPM?',
                options: [
                  'Nothing, they are identical tools',
                  'Automatic dependency resolution and repository management',
                  'A GUI only',
                  'Container image management',
                ],
                answerIndex: 1,
                explanation: 'rpm installs/queries individual packages; DNF resolves dependencies and manages repos on top of it.',
              },
              {
                question: 'Which command shows which installed package owns a specific file?',
                options: ['rpm -qi <pkg>', 'rpm -ql <pkg>', 'rpm -qf <path>', 'dnf info <pkg>'],
                answerIndex: 2,
                explanation: 'rpm -qf <path> reverses the usual lookup — given a file path, it tells you the owning package.',
              },
            ],
            shortAnswer: [
              {
                question: 'What command adds a Flatpak remote named "flathub" pointing at a given URL?',
                modelAnswer: 'flatpak remote-add --if-not-exists flathub <repo-url>',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'shell-scripts',
      title: 'Simple Shell Scripts',
      objectiveGroup: 'Create Simple Shell Scripts',
      lessons: [
        {
          id: 'shell-scripts-basics',
          title: 'Conditionals, Loops, and Script Input',
          objectiveRef:
            'Conditionally execute code; use looping constructs; process script inputs; process output of shell commands within a script',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `RHCSA shell scripting is deliberately basic — you're not expected to write elaborate
programs, just automate small repetitive admin tasks with correct bash syntax.

Every script starts with a shebang: #!/bin/bash. Make it executable with chmod +x, then run it with
./script.sh (or bash script.sh without the executable bit).

Conditionals use if/then/elif/else/fi, with a test expression in either test ... or the more common
[ ... ] / [[ ... ]] form (double brackets support more operators and don't word-split unquoted
variables, so prefer them). Common tests: -f (file exists), -d (directory exists), -z / -n (string
empty/non-empty), -eq/-ne/-lt/-gt (numeric comparison — never use == for numbers), = / != (string
comparison). Example: if [ -f "$1" ]; then echo "exists"; fi.

Looping: for var in list; do ... done iterates over a list of words, files (for f in *.log), or a
range (for i in {1..5}). while condition; do ... done loops as long as a test is true — common for
"process each line of a file" via while read -r line; do ... done < file.

Script inputs arrive as positional parameters: $1, $2, etc. are the arguments passed on the command
line, $0 is the script's own name, $# is the argument count, and "$@" expands to all arguments
(quoted, so each stays a separate word — always prefer "$@" over $@).

Capturing command output uses command substitution: var=$(some-command) or the older backtick form.
This lets a script make decisions based on live system state, e.g. count=$(ls /var/log | wc -l).
Exit status of the last command is in $? (0 = success by convention) — useful for conditionals like
if [ $? -eq 0 ]; then, though checking the command directly (if some-command; then) is usually
cleaner than referencing $? afterward.`,
          commandReference: [
            { cmd: '#!/bin/bash', desc: 'Shebang line — first line of every script' },
            { cmd: 'chmod +x script.sh && ./script.sh', desc: 'Make a script executable and run it' },
            { cmd: 'if [ -f "$1" ]; then ... fi', desc: 'Conditional: run block if $1 is an existing file' },
            { cmd: 'for f in *.log; do ... done', desc: 'Loop over matching files' },
            { cmd: 'while read -r line; do ... done < file', desc: 'Loop over each line of a file' },
            { cmd: '"$@"', desc: 'All script arguments, correctly quoted/separated' },
            { cmd: 'count=$(ls | wc -l)', desc: 'Capture command output into a variable' },
            { cmd: '[ "$1" = "start" ]', desc: 'String comparison in a test expression' },
          ],
          simDrill: {
            scenario:
              'Write a test expression (the part inside the brackets is what matters) to check whether ' +
              'the file path stored in $1 exists as a regular file. Use single-bracket test syntax: [ ... ]',
            checks: [
              {
                prompt: 'Enter the test expression:',
                expected: ['^\\[\\s+-f\\s+"?\\$1"?\\s+\\]$'],
                hint: 'The -f test checks for an existing regular file. Syntax: [ -f "$1" ]',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your VM, write a script ~/checklog.sh that takes a filename as $1, and prints "exists" ' +
              'if it\'s a regular file or "missing" otherwise, using an if/else.\n' +
              '2. Make it executable and run it against a real file, e.g.: ./checklog.sh /etc/hostname\n' +
              '3. Paste the script\'s output below.',
            verifyCommand: './checklog.sh /etc/hostname',
            expectedPattern: '^exists$',
            expectedPatternDesc: 'Output should be exactly "exists" (since /etc/hostname is a real file)',
          },
          quiz: {
            mcq: [
              {
                question: 'Why is "$@" (quoted) generally preferred over $@ (unquoted) for handling all script arguments?',
                options: [
                  'There is no difference',
                  'Quoted form preserves each argument as a separate word even if it contains spaces',
                  'Unquoted form is faster',
                  'Quoted form only works in loops',
                ],
                answerIndex: 1,
                explanation: 'Without quotes, arguments containing spaces get word-split incorrectly; "$@" keeps each argument intact.',
              },
              {
                question: 'Which syntax correctly captures the output of a command into a variable?',
                options: ['var = $(command)', 'var=$(command)', 'var <- command', 'var=`command`x'],
                answerIndex: 1,
                explanation: 'Bash variable assignment must have no spaces around =; $(command) is the modern command substitution syntax.',
              },
            ],
            shortAnswer: [
              {
                question: 'What loop construct would you use to process a file line by line?',
                modelAnswer: 'while read -r line; do ... done < file',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'operate-systems',
      title: 'Operate Running Systems',
      objectiveGroup: 'Operate Running Systems',
      lessons: [
        {
          id: 'operate-systems-boot-processes-logs',
          title: 'Boot Targets, Processes, and Journald',
          objectiveRef:
            'Boot/reboot/shutdown; boot into targets; interrupt boot; manage processes; adjust scheduling; tuning profiles; system logs/journals; preserve journals',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `RHEL uses systemd for boot, service, and process management. Boot targets replace the
old SysV runlevels — multi-user.target (text-mode multi-user, roughly old runlevel 3) and
graphical.target (roughly old runlevel 5) are the two you'll deal with most. systemctl get-default
shows the default target; systemctl set-default <target> changes it persistently; systemctl isolate
<target> switches immediately without changing the default.

Boot/reboot/shutdown: systemctl reboot, systemctl poweroff, shutdown -h now — all normal, graceful
shutdowns that stop services cleanly.

Interrupting boot to gain access (e.g. forgotten root password) means editing the kernel command
line at the GRUB menu (press 'e'), appending rd.break (drops to an early initramfs shell to reset
a password by remounting /sysroot read-write) or init=/bin/bash / rw for a more direct single-user
style entry — exact recovery steps are commonly tested hands-on rather than as a single command.

Process management: ps aux or ps -ef lists processes; top or the newer htop show live CPU/memory
usage — sort by %CPU or %MEM to find heavy hitters. kill <pid> sends SIGTERM (graceful) by default;
kill -9 <pid> sends SIGKILL (immediate, ungraceful); killall <name> / pkill <pattern> target by name
instead of PID. Adjusting scheduling priority: nice -n <value> command starts a process at a given
niceness (-20 highest priority to 19 lowest); renice <value> -p <pid> adjusts an already-running
process.

Tuning profiles: tuned-adm list shows available profiles, tuned-adm active shows the current one,
tuned-adm profile <name> switches (e.g. throughput-performance, virtual-guest, powersave).

Logging: journalctl reads the systemd journal. journalctl -u <service> filters to one unit,
journalctl -f follows live (like tail -f), journalctl --since "1 hour ago" filters by time,
journalctl -p err filters by priority. By default the journal may be volatile (memory-only,
lost on reboot) — to preserve it across reboots, ensure /var/log/journal exists (mkdir -p
/var/log/journal, then restart systemd-journald) so it switches to persistent storage automatically.`,
          commandReference: [
            { cmd: 'systemctl get-default', desc: 'Show the current default boot target' },
            { cmd: 'systemctl set-default multi-user.target', desc: 'Set the default boot target persistently' },
            { cmd: 'systemctl isolate graphical.target', desc: 'Switch to a target immediately, without changing default' },
            { cmd: 'ps aux --sort=-%mem | head', desc: 'List processes sorted by memory usage' },
            { cmd: 'kill -9 1234', desc: 'Force-kill process 1234' },
            { cmd: 'renice -n 10 -p 1234', desc: 'Lower priority (raise niceness) of a running process' },
            { cmd: 'tuned-adm profile throughput-performance', desc: 'Switch active tuning profile' },
            { cmd: 'journalctl -u sshd --since today', desc: "Show today's journal entries for the sshd unit" },
            { cmd: 'mkdir -p /var/log/journal && systemctl restart systemd-journald', desc: 'Make the journal persistent across reboots' },
          ],
          simDrill: {
            scenario: 'Set the system\'s default boot target to multi-user.target (text mode, no GUI), persistently.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^systemctl\\s+set-default\\s+multi-user\\.target$'],
                hint: 'Syntax: systemctl set-default <target>',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your VM, make the systemd journal persistent: mkdir -p /var/log/journal, then ' +
              'sudo systemctl restart systemd-journald.\n' +
              '2. Confirm journald is using persistent storage by checking its status.\n' +
              '3. Run: journalctl --disk-usage\n' +
              '4. Paste the output below.',
            verifyCommand: 'journalctl --disk-usage',
            expectedPattern: 'Archived and active journals take up',
            expectedPatternDesc: 'Output should mention "Archived and active journals take up ..." with a nonzero size',
          },
          quiz: {
            mcq: [
              {
                question: 'What is the difference between systemctl set-default and systemctl isolate?',
                options: [
                  'They do the same thing',
                  'set-default changes the persistent default target; isolate switches immediately without changing the default',
                  'isolate is only for graphical.target',
                  'set-default requires a reboot; isolate does not exist in RHEL 10',
                ],
                answerIndex: 1,
                explanation: 'set-default is persistent across reboots; isolate is an immediate, one-time switch.',
              },
              {
                question: 'Which signal does plain "kill <pid>" send by default?',
                options: ['SIGKILL (9)', 'SIGTERM (15)', 'SIGHUP (1)', 'SIGSTOP (19)'],
                answerIndex: 1,
                explanation: 'Plain kill sends SIGTERM, a graceful request to terminate; SIGKILL requires kill -9 explicitly.',
              },
            ],
            shortAnswer: [
              {
                question: 'What steps make the systemd journal persist across reboots instead of being memory-only?',
                modelAnswer: 'mkdir -p /var/log/journal, then restart systemd-journald (systemctl restart systemd-journald)',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'filesystems',
      title: 'File Systems',
      objectiveGroup: 'Create and Configure File Systems',
      lessons: [
        {
          id: 'filesystems-mount-nfs-autofs',
          title: 'Filesystems, NFS Mounts, and autofs',
          objectiveRef:
            'Create/mount/unmount VFAT, ext4, XFS filesystems; mount NFS network filesystems; configure autofs; diagnose file permission problems',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `Once you have a block device (partition or LV), you format it with a filesystem
before it's usable. mkfs.xfs, mkfs.ext4, and mkfs.vfat create XFS, ext4, and VFAT (FAT32, common for
cross-platform USB drives) filesystems respectively. XFS is RHEL's default for the root filesystem;
ext4 remains common and, unlike XFS, can be shrunk as well as grown.

Mounting: mount /dev/vg/lv /mnt/data attaches a filesystem at a mount point (an existing empty
directory); umount /mnt/data detaches it. For persistence across reboots, entries go in /etc/fstab
— one line per filesystem, with device, mount point, type, options, dump, and fsck-order fields.
Always identify devices by UUID or label rather than /dev/sdX names in fstab, since device names can
shift between boots: blkid shows a device's UUID, and you reference it as UUID=xxxx-xxxx in fstab.
After editing fstab, mount -a tests it without rebooting (it will error immediately on a bad entry
rather than leaving you with a system that won't boot).

NFS lets you mount a filesystem exported by another Linux server over the network. A basic mount:
mount -t nfs server:/export/path /mnt/point (or often just mount server:/export/path /mnt/point,
since nfs is inferred). Persistent NFS mounts go in /etc/fstab like local ones, just with the
server:/path syntax as the device field and nfs as the type.

autofs mounts filesystems on demand (when accessed) and unmounts them after a period of inactivity,
which avoids permanently tying up network mounts. It's configured via /etc/auto.master, which maps a
base directory to a map file (e.g. /home /etc/auto.home), and that map file lists the actual mount
rules (key, options, and location). The autofs service (systemctl enable --now autofs) must be
running for this to take effect.

Diagnosing permission problems: beyond basic ugo/rwx (covered in Essential Tools), remember that
directory execute permission is required to traverse into it, and that NFS/network mounts can add
another layer — a file can look world-writable locally but still be denied by server-side exports or
UID mapping. ls -ld on each directory in a path, plus id to confirm your UID/GID, are the first
diagnostic steps for "permission denied" surprises.`,
          commandReference: [
            { cmd: 'mkfs.xfs /dev/vg_data/lv_app', desc: 'Format a device with XFS' },
            { cmd: 'mkfs.ext4 /dev/sdb1', desc: 'Format a device with ext4' },
            { cmd: 'blkid /dev/sdb1', desc: "Show a device's UUID and filesystem type" },
            { cmd: 'mount UUID=xxxx-xxxx /mnt/data', desc: 'Mount by UUID (also how fstab should reference it)' },
            { cmd: 'mount -a', desc: 'Mount everything in /etc/fstab (also validates it)' },
            { cmd: 'mount server:/export/data /mnt/nfs', desc: 'Mount an NFS export' },
            { cmd: 'systemctl enable --now autofs', desc: 'Enable and start the autofs service' },
            { cmd: 'ls -ld /some/dir', desc: 'Check ownership/permissions on a directory' },
          ],
          simDrill: {
            scenario: 'Format /dev/sdb1 with the XFS filesystem.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^mkfs\\.xfs\\s+/dev/sdb1$'],
                hint: 'Syntax: mkfs.xfs <device>',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your VM, create a small spare partition or LV, format it as ext4, and mount it at ' +
              '/mnt/labfs (create the directory first).\n' +
              '2. Add an entry to /etc/fstab using its UUID (find it with blkid), then run mount -a to verify it.\n' +
              '3. Run: findmnt /mnt/labfs\n' +
              '4. Paste the output below.',
            verifyCommand: 'findmnt /mnt/labfs',
            expectedPattern: '/mnt/labfs',
            expectedPatternDesc: 'Output should show /mnt/labfs as an active mount point',
          },
          quiz: {
            mcq: [
              {
                question: 'Why should /etc/fstab reference devices by UUID instead of /dev/sdX names?',
                options: [
                  'UUIDs are shorter to type',
                  '/dev/sdX names can shift between boots, especially with multiple disks',
                  'fstab does not support /dev/sdX syntax',
                  'UUIDs are required for NFS only',
                ],
                answerIndex: 1,
                explanation: 'Device enumeration order (sda, sdb, ...) isn\'t guaranteed stable across reboots; UUIDs are.',
              },
              {
                question: 'What does autofs do differently from a normal /etc/fstab mount?',
                options: [
                  'It mounts on access and unmounts after inactivity, rather than mounting at boot permanently',
                  'It only works with XFS',
                  'It requires manual mount/umount commands',
                  'It replaces the need for NFS',
                ],
                answerIndex: 0,
                explanation: 'autofs is on-demand, on-idle-unmount — useful for network mounts that shouldn\'t stay attached forever.',
              },
            ],
            shortAnswer: [
              {
                question: 'What command validates all of /etc/fstab without rebooting, right after you edit it?',
                modelAnswer: 'mount -a',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'deploy-maintain',
      title: 'Deploy, Configure & Maintain',
      objectiveGroup: 'Deploy, Configure, and Maintain Systems',
      lessons: [
        {
          id: 'deploy-maintain-scheduling-boot-time',
          title: 'Scheduled Tasks, Boot-Time Services, and Time Sync',
          objectiveRef:
            'Schedule tasks with at/cron/systemd timers; start/stop/enable services at boot; configure default boot target; configure time service clients; modify the bootloader',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `Three ways to schedule work on RHEL, each suited to a different case. at runs a
command once at a future time: echo "command" | at 22:00 (or at now + 10 minutes), then atq lists
pending jobs and atrm <job> cancels one. cron runs commands repeatedly on a schedule defined in
crontab -e (per-user) or files under /etc/cron.d/, using the classic 5-field syntax (minute hour
day-of-month month day-of-week command), e.g. 0 2 * * * /usr/local/bin/backup.sh runs daily at 2am.
systemd timer units are the modern equivalent — a .timer unit paired with a .service unit of the
same name, enabled with systemctl enable --now myjob.timer; they integrate with systemd's logging
and dependency system better than cron, and are what Red Hat now steers admins toward for anything
non-trivial.

Services and boot: systemctl start/stop <service> controls a service right now; systemctl enable /
disable controls whether it starts automatically at boot — these are independent (a service can be
running but not enabled, or enabled but not currently running). systemctl enable --now does both at
once. systemctl status <service> shows current state plus recent log lines. The default boot target
(covered in Operate Running Systems) is also part of "deploy and maintain" in the sense that it's a
persistent config choice you make once during setup.

Time sync: chronyd is RHEL's NTP client/server daemon. chronyc sources shows which time servers are
configured and their sync status; chronyc tracking shows current offset/drift. Servers are
configured in /etc/chrony.conf (or drop-in files) with server or pool directives. timedatectl shows
and sets the system clock/timezone, and timedatectl set-ntp true/false toggles automatic sync.

Bootloader: RHEL 10 uses GRUB2. Kernel command-line defaults live in /etc/default/grub; after
editing that file, regenerate the actual config with grub2-mkconfig -o /boot/grub2/grub.cfg (BIOS)
or the equivalent EFI path (/boot/efi/EFI/redhat/grub.cfg) — editing /etc/default/grub alone does
nothing until you regenerate. grubby is often faster for one-off changes, e.g. grubby
--update-kernel=ALL --args="some.param=value" to add a kernel argument to all installed kernels
without hand-editing config files.`,
          commandReference: [
            { cmd: 'echo "backup.sh" | at 22:00', desc: 'Schedule a one-time job for 10pm' },
            { cmd: 'atq / atrm <job>', desc: 'List / cancel pending at jobs' },
            { cmd: 'crontab -e', desc: 'Edit your personal crontab' },
            { cmd: '0 2 * * * /usr/local/bin/backup.sh', desc: 'Cron syntax: run daily at 2am' },
            { cmd: 'systemctl enable --now myjob.timer', desc: 'Enable and start a systemd timer unit' },
            { cmd: 'systemctl enable --now httpd', desc: 'Enable a service at boot and start it now' },
            { cmd: 'chronyc sources', desc: 'Show configured NTP sources and sync status' },
            { cmd: 'timedatectl set-timezone America/New_York', desc: 'Set the system timezone' },
            { cmd: 'grubby --update-kernel=ALL --args="param=value"', desc: 'Add a kernel argument to all installed kernels' },
          ],
          simDrill: {
            scenario: 'Enable the "httpd" service so it starts automatically at boot, and start it right now, in one command.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^systemctl\\s+enable\\s+--now\\s+httpd$'],
                hint: 'Syntax: systemctl enable --now <service>',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your VM, check whether chronyd is syncing time correctly.\n' +
              '2. Run: chronyc tracking\n' +
              '3. Paste the output below.',
            verifyCommand: 'chronyc tracking',
            expectedPattern: 'Reference ID',
            expectedPatternDesc: 'Output should include a "Reference ID" line (confirms chronyd is running and reachable)',
          },
          quiz: {
            mcq: [
              {
                question: 'What is the practical difference between systemctl start and systemctl enable?',
                options: [
                  'They are the same command',
                  'start runs a service now; enable makes it start automatically at boot — independent of each other',
                  'enable runs a service now; start makes it persistent',
                  'start only works on timers, enable only works on services',
                ],
                answerIndex: 1,
                explanation: 'A service can be started-but-not-enabled or enabled-but-not-started; enable --now does both.',
              },
              {
                question: 'After editing /etc/default/grub, what must you run for the change to take effect?',
                options: [
                  'Nothing, it applies immediately',
                  'reboot only',
                  'grub2-mkconfig -o <path-to-grub.cfg> to regenerate the actual config',
                  'systemctl restart grub',
                ],
                answerIndex: 2,
                explanation: '/etc/default/grub is just input; grub2-mkconfig regenerates the real grub.cfg that GRUB reads at boot.',
              },
            ],
            shortAnswer: [
              {
                question: 'What is the modern systemd-native alternative to a cron job, and what two unit types does it pair?',
                modelAnswer: 'A systemd timer unit (.timer) paired with a matching .service unit of the same name.',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'networking',
      title: 'Basic Networking',
      objectiveGroup: 'Manage Basic Networking',
      lessons: [
        {
          id: 'networking-nmcli-firewalld',
          title: 'IP Config, Hostnames, and firewalld',
          objectiveRef:
            'Configure IPv4/IPv6 addresses; configure hostname resolution; configure network services at boot; restrict network access with firewalld',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `RHEL manages networking through NetworkManager, and nmcli is its command-line
interface — the expected tool for RHCSA (not manually editing old ifcfg files, though those still
exist under the hood). Connections are NetworkManager's config objects (roughly one per interface),
distinct from devices (the physical/virtual interfaces themselves).

nmcli connection show lists configured connections; nmcli device status shows interfaces and their
state. To set a static IPv4 address: nmcli connection modify <conn-name> ipv4.addresses
192.168.1.50/24 ipv4.gateway 192.168.1.1 ipv4.dns 192.168.1.1 ipv4.method manual — then
nmcli connection up <conn-name> to apply it. IPv6 follows the same pattern with ipv6.* properties.
For quick, non-persistent testing you can also use ip addr add/del, but that doesn't survive a
reboot or NetworkManager reload — nmcli is what persists.

Hostname: hostnamectl set-hostname <name> sets the system's hostname persistently (updates
/etc/hostname). Name resolution for hosts without DNS entries goes in /etc/hosts (IP, then
hostname(s), one mapping per line); resolv.conf (usually managed automatically by NetworkManager
now) points at DNS servers for everything else.

Configuring network services to start at boot is the same systemctl enable pattern from Deploy &
Maintain — NetworkManager itself is enabled by default; individual network-dependent services
(sshd, chronyd, etc.) each get their own enable.

firewalld is RHEL's default firewall management daemon, built on nftables. It uses zones (public,
internal, trusted, etc.) that group interfaces and rules by trust level — the default zone is
usually "public". firewall-cmd --get-active-zones shows what's assigned; firewall-cmd
--zone=public --add-service=http --permanent opens a named service (from a predefined list —
firewall-cmd --get-services shows them); --add-port=8080/tcp opens an arbitrary port. Changes with
--permanent don't take effect immediately — you also need firewall-cmd --reload (or omit
--permanent for an immediate-but-non-persistent change, useful for testing before committing).`,
          commandReference: [
            { cmd: 'nmcli device status', desc: 'List interfaces and their connection state' },
            { cmd: 'nmcli connection show', desc: 'List configured NetworkManager connections' },
            {
              cmd: 'nmcli connection modify eth0 ipv4.addresses 192.168.1.50/24 ipv4.gateway 192.168.1.1 ipv4.method manual',
              desc: 'Set a static IPv4 address on a connection',
            },
            { cmd: 'nmcli connection up eth0', desc: 'Apply/activate a connection after modifying it' },
            { cmd: 'hostnamectl set-hostname web01.example.com', desc: 'Set the persistent system hostname' },
            { cmd: 'firewall-cmd --get-active-zones', desc: 'Show zones currently assigned to interfaces' },
            { cmd: 'firewall-cmd --zone=public --add-service=http --permanent', desc: 'Permanently allow HTTP in the public zone' },
            { cmd: 'firewall-cmd --reload', desc: 'Apply pending --permanent firewalld changes' },
          ],
          simDrill: {
            scenario: 'Permanently open the "http" service in firewalld\'s public zone.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^firewall-cmd\\s+--zone=public\\s+--add-service=http\\s+--permanent$'],
                hint: 'Syntax: firewall-cmd --zone=<zone> --add-service=<service> --permanent',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your VM, permanently open the "http" service in the default firewalld zone, then reload.\n' +
              '2. Confirm it took effect.\n' +
              '3. Run: firewall-cmd --list-services\n' +
              '4. Paste the output below.',
            verifyCommand: 'firewall-cmd --list-services',
            expectedPattern: '\\bhttp\\b',
            expectedPatternDesc: 'Output should include "http" among the listed services',
          },
          quiz: {
            mcq: [
              {
                question: 'Why use nmcli instead of "ip addr add" to configure a static IP on RHEL?',
                options: [
                  'ip addr add does not exist on RHEL',
                  'nmcli changes persist across reboots via NetworkManager; ip addr add is immediate but not persistent',
                  'They are identical in every way',
                  'nmcli is only for IPv6',
                ],
                answerIndex: 1,
                explanation: 'nmcli writes to NetworkManager\'s persistent connection profiles; ip addr add is a live, non-persistent change.',
              },
              {
                question: 'After running firewall-cmd with --permanent, what else must you do for the change to take effect immediately?',
                options: [
                  'Nothing else is needed',
                  'Reboot the whole system',
                  'Run firewall-cmd --reload',
                  'Restart NetworkManager',
                ],
                answerIndex: 2,
                explanation: '--permanent only writes the change to the saved config; --reload applies it to the running firewall.',
              },
            ],
            shortAnswer: [
              {
                question: 'What command sets the persistent system hostname to "app01.example.com"?',
                modelAnswer: 'hostnamectl set-hostname app01.example.com',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'security',
      title: 'Security (SELinux & firewalld)',
      objectiveGroup: 'Manage Security',
      lessons: [
        {
          id: 'security-selinux-ssh',
          title: 'SELinux Modes, Contexts, Booleans, and SSH Keys',
          objectiveRef:
            'Set enforcing/permissive SELinux modes; list/identify SELinux contexts; restore default file contexts; manage SELinux port labels; use SELinux booleans; configure key-based SSH auth',
          rhelVersion: 'RHEL 10',
          source: SOURCE_EX200,
          explanation: `SELinux is mandatory access control layered on top of normal ugo/rwx permissions —
even if standard permissions would allow an action, SELinux policy can still block it (and vice
versa isn't true: SELinux never grants access that regular permissions deny).

Modes: getenforce shows the current mode (Enforcing, Permissive, or Disabled). setenforce 1/0
toggles Enforcing/Permissive immediately but doesn't survive reboot — persistent mode lives in
/etc/selinux/config (SELINUX=enforcing/permissive/disabled). Permissive logs denials without
blocking them, useful for debugging; Disabled turns SELinux off entirely (rarely desired, and
switching to/from Disabled requires a reboot with a full filesystem relabel).

Contexts label every process and file with a type (the most relevant part for RHCSA), e.g.
httpd_sys_content_t for web content. ls -Z shows file contexts; ps -eZ shows process contexts.
When you move or create a file in an unexpected location, it often inherits the wrong context (e.g.
copying web content to a non-standard directory) — restorecon -Rv <path> resets it back to policy's
expected default; semanage fcontext -a -t <type> <path-pattern> permanently registers a new default
context mapping for a path (so future restorecon runs, and relabels, respect it too).

Booleans are policy on/off switches for specific behaviors without editing the whole policy —
getsebool -a lists them all, getsebool <name> shows one, setsebool <name> on/off changes it
temporarily, and setsebool -P <name> on/off makes it persistent. Example: httpd_can_network_connect
controls whether the web server is allowed to make outbound network connections at all.

Port labels: SELinux also tracks which ports a service type is allowed to bind. semanage port -l
lists them; semanage port -a -t http_port_t -p tcp 8080 adds a new port to an existing type's
allowed list — necessary if you move a service to a non-standard port and want it to still work
under SELinux enforcement.

Key-based SSH: ssh-keygen -t ed25519 generates a keypair; ssh-copy-id user@host copies your public
key to the remote's ~/.ssh/authorized_keys (creating the directory/file with correct permissions —
0700 for ~/.ssh, 0600 for authorized_keys, which SSH enforces strictly). After confirming key auth
works, password auth can be disabled server-side in /etc/ssh/sshd_config
(PasswordAuthentication no), then systemctl restart sshd.`,
          commandReference: [
            { cmd: 'getenforce / setenforce 1', desc: 'Show / temporarily set SELinux mode' },
            { cmd: 'ls -Z file', desc: 'Show a file\'s SELinux context' },
            { cmd: 'restorecon -Rv /path', desc: 'Reset file(s) to their policy-default context' },
            { cmd: 'semanage fcontext -a -t httpd_sys_content_t "/web(/.*)?"', desc: 'Permanently register a default context for a path' },
            { cmd: 'getsebool httpd_can_network_connect', desc: 'Show a boolean\'s current state' },
            { cmd: 'setsebool -P httpd_can_network_connect on', desc: 'Persistently enable a boolean' },
            { cmd: 'semanage port -a -t http_port_t -p tcp 8080', desc: 'Allow a service type to bind an extra port' },
            { cmd: 'ssh-keygen -t ed25519', desc: 'Generate an SSH keypair' },
            { cmd: 'ssh-copy-id user@host', desc: 'Copy your public key to a remote host for key-based login' },
          ],
          simDrill: {
            scenario: 'Reset the SELinux context of everything under /var/www to its policy-default value, recursively, with verbose output.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^restorecon\\s+-Rv\\s+/var/www$'],
                hint: 'Syntax: restorecon -Rv <path> (-R recursive, -v verbose)',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your VM, confirm SELinux is enforcing: getenforce\n' +
              '2. Generate an SSH keypair if you don\'t have one, and copy it to a second account or VM with ssh-copy-id.\n' +
              '3. Confirm key-based login works, then run: getenforce\n' +
              '4. Paste the output below.',
            verifyCommand: 'getenforce',
            expectedPattern: '^Enforcing$',
            expectedPatternDesc: 'Output should be exactly "Enforcing"',
          },
          quiz: {
            mcq: [
              {
                question: 'If a file has correct ugo/rwx permissions but SELinux still denies access, what\'s happening?',
                options: [
                  'This is impossible',
                  'SELinux is an additional access-control layer that can deny even when standard permissions allow',
                  'The permissions must be wrong somewhere',
                  'SELinux only applies to network access',
                ],
                answerIndex: 1,
                explanation: 'SELinux and standard permissions are independent, additive checks — both must allow an action.',
              },
              {
                question: 'What is the difference between setsebool and setsebool -P?',
                options: [
                  'No difference',
                  'setsebool alone changes it temporarily; -P makes the change persist across reboots',
                  '-P is required for all boolean changes',
                  'setsebool -P is for ports, not booleans',
                ],
                answerIndex: 1,
                explanation: 'Like setenforce vs /etc/selinux/config, plain setsebool is temporary; -P persists the change.',
              },
            ],
            shortAnswer: [
              {
                question: 'What command resets a file/directory tree back to its SELinux policy-default context?',
                modelAnswer: 'restorecon -Rv <path>',
              },
            ],
          },
        },
      ],
    },
  ],
}
