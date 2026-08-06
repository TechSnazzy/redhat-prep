// RHCE (EX294) curriculum data.
// Source of truth for objectives: https://www.redhat.com/en/services/training/ex294-red-hat-certified-engineer-rhce-exam-red-hat-enterprise-linux
// Objectives fetched/confirmed 2026-08-05.
// unverified — confirm exact target RHEL/Ansible Automation Platform version against
// current docs.redhat.com before treating command syntax as exam-final; the official
// page did not state exam duration or a single pinned product version in this pass.
//
// This track is locked until the RHCSA track is 100% complete (see lib/progress.js).

const SOURCE_EX294 = {
  label: 'Red Hat EX294 Exam Objectives',
  url: 'https://www.redhat.com/en/services/training/ex294-red-hat-certified-engineer-rhce-exam-red-hat-enterprise-linux',
}

export const rhceTrack = {
  id: 'rhce',
  title: 'RHCE',
  fullName: 'Red Hat Certified Engineer (EX294)',
  rhelVersion: 'RHEL 9/10 + Ansible Automation Platform (confirm current pin against docs.redhat.com)',
  source: SOURCE_EX294,
  categories: [
    {
      id: 'ansible-core',
      title: 'Ansible Core Components & Setup',
      objectiveGroup: 'Understand core components of Ansible; install/configure a control node',
      lessons: [
        {
          id: 'ansible-core-control-node-adhoc',
          title: 'Control Node Setup and Ad-Hoc Commands',
          objectiveRef:
            'Install and configure an Ansible control node; configure managed nodes; understand inventories, modules, variables, facts, plays, playbooks, and configuration files',
          rhelVersion: 'RHEL 9/10, Ansible',
          source: SOURCE_EX294,
          explanation: `Ansible automates configuration over SSH — no agent runs on managed nodes, just
Python. The control node is the machine you run ansible/ansible-playbook from; it needs the ansible
package (or ansible-core, the minimal package that ships just the engine) installed.

Core vocabulary: an inventory lists the hosts/groups you manage. A module is a unit of work (e.g.
the "user" module creates accounts, "dnf" installs packages) — modules are idempotent, meaning
running them twice produces the same end state without erroring on the second run. A task is one
module invocation with specific arguments; a play is an ordered list of tasks applied to a group of
hosts; a playbook is a YAML file containing one or more plays. Facts are data Ansible automatically
gathers about each managed host (IP addresses, OS version, memory, etc.) at the start of a play,
available as variables like ansible_facts['os_family'].

Configuration lives in ansible.cfg — Ansible searches (in order) ANSIBLE_CONFIG env var, ./ansible.cfg
in the current directory, ~/.ansible.cfg, then /etc/ansible/ansible.cfg, using the first one found.
Common settings: inventory (default inventory path), remote_user, and privilege escalation defaults.

Before Ansible can manage a node, it needs SSH access (usually key-based — ssh-copy-id to distribute
your public key) and, for anything requiring root, privilege escalation: become: true in a
play/task, with become_method (sudo by default) and become_user (root by default). The managed
node's user typically needs passwordless sudo configured, or Ansible must be told to prompt for the
become password with --ask-become-pass (-K).

Ad-hoc commands run a single module against inventory hosts without writing a playbook — useful for
quick checks or one-off changes: ansible <group> -m <module> -a "<args>". ansible all -m ping tests
connectivity (the "ping" module, not ICMP — it verifies Python + SSH work end to end).`,
          commandReference: [
            { cmd: 'sudo dnf install ansible-core', desc: 'Install Ansible on the control node' },
            { cmd: 'ansible all -m ping', desc: 'Ad-hoc: verify connectivity to every inventory host' },
            { cmd: 'ansible webservers -m dnf -a "name=httpd state=present" -b', desc: 'Ad-hoc: install a package with privilege escalation' },
            { cmd: 'ansible-config view', desc: 'Show the effective ansible.cfg being used' },
            { cmd: 'ansible-doc -l', desc: 'List all available modules' },
            { cmd: 'ansible-doc dnf', desc: 'Show documentation/examples for a specific module' },
            { cmd: 'ssh-copy-id user@managed-node', desc: 'Distribute your SSH key to a managed node' },
          ],
          simDrill: {
            scenario: 'Run an ad-hoc ping module check against every host in your inventory (the group "all").',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^ansible\\s+all\\s+-m\\s+ping$'],
                hint: 'Syntax: ansible <group> -m <module>',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your control node VM, install ansible-core and set up SSH key access to at least one ' +
              'managed node (can be another VM, or the control node managing itself via localhost).\n' +
              '2. Create a minimal inventory file (even one line) and run: ansible all -m ping -i <your-inventory-file>\n' +
              '3. Paste the output below.',
            verifyCommand: 'ansible all -m ping -i <your-inventory-file>',
            expectedPattern: '"ping":\\s*"pong"',
            expectedPatternDesc: 'Output should include "ping": "pong" for a successful host (SUCCESS status, not UNREACHABLE)',
          },
          quiz: {
            mcq: [
              {
                question: 'What makes an Ansible module "idempotent"?',
                options: [
                  'It only runs once ever',
                  'Running it repeatedly produces the same end state without erroring or duplicating changes',
                  'It requires no arguments',
                  'It only works on the control node',
                ],
                answerIndex: 1,
                explanation: 'Idempotent modules check current state first and only change what\'s needed — safe to re-run.',
              },
              {
                question: 'What is the difference between a play and a playbook?',
                options: [
                  'They are the same thing',
                  'A play is a list of tasks for a host group; a playbook is a YAML file containing one or more plays',
                  'A playbook only contains one task',
                  'A play requires a role, a playbook does not',
                ],
                answerIndex: 1,
                explanation: 'Playbooks are the file; plays are the host-group + task-list structures inside it.',
              },
            ],
            shortAnswer: [
              {
                question: 'What ad-hoc command tests connectivity to every host in your inventory?',
                modelAnswer: 'ansible all -m ping',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'ansible-inventory',
      title: 'Inventories & Configuration',
      objectiveGroup: 'Create a static host inventory file; configure managed nodes; run playbooks',
      lessons: [
        {
          id: 'ansible-inventory-static-groups',
          title: 'Static Inventories and Group Structure',
          objectiveRef: 'Create a static host inventory file and manage hosts and groups in inventory',
          rhelVersion: 'RHEL 9/10, Ansible',
          source: SOURCE_EX294,
          explanation: `A static inventory is a plain text (INI-style) or YAML file listing hosts, grouped
by role. INI-style example:

[webservers]
web1.example.com
web2.example.com

[dbservers]
db1.example.com

[webservers:vars]
http_port=8080

Groups can be nested with :children — [east:children] listing webservers and dbservers puts all
their hosts into a combined "east" group too. The built-in "all" group always includes every host;
"ungrouped" catches hosts not assigned elsewhere.

Host and group variables can live directly in the inventory ([group:vars] sections, or
host ansible_host=1.2.3.4 inline), but for anything beyond a couple of values it's cleaner to use
host_vars/ and group_vars/ directories next to the inventory — a file host_vars/web1.example.com.yml
is automatically loaded for that host, group_vars/webservers.yml for that group.

Common per-host connection variables: ansible_host (actual IP/hostname to connect to, if different
from the inventory name), ansible_port, ansible_user, ansible_ssh_private_key_file.

Running a playbook: ansible-playbook -i inventory site.yml. Use --check for a dry run (reports what
would change without changing anything — requires modules that support check mode, most do),
--limit <group-or-host> to restrict which hosts a run applies to, and -v/-vv/-vvv for increasing
verbosity when debugging a failure. ansible-navigator run site.yml is Red Hat's newer,
container-based front-end for running playbooks with a more structured, replayable UI — functionally
layered on top of the same ansible-playbook engine, and is the tool Red Hat's current EX294
materials lean toward over bare ansible-playbook.`,
          commandReference: [
            { cmd: '[webservers]\nweb1 web2', desc: 'INI inventory: define a group and its hosts' },
            { cmd: '[east:children]\nwebservers\ndbservers', desc: 'Nest groups into a parent group' },
            { cmd: 'ansible-playbook -i inventory site.yml', desc: 'Run a playbook against a given inventory' },
            { cmd: 'ansible-playbook site.yml --check', desc: 'Dry run: show what would change' },
            { cmd: 'ansible-playbook site.yml --limit webservers', desc: 'Restrict a run to one group/host' },
            { cmd: 'ansible-inventory -i inventory --list', desc: 'Show the fully parsed inventory as JSON' },
            { cmd: 'ansible-navigator run site.yml -i inventory', desc: 'Run a playbook via ansible-navigator' },
          ],
          simDrill: {
            scenario: 'Run the playbook site.yml against inventory "hosts.ini" as a dry run (no real changes).',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^ansible-playbook\\s+-i\\s+hosts\\.ini\\s+site\\.yml\\s+--check$'],
                hint: 'Syntax: ansible-playbook -i <inventory> <playbook> --check',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your control node, create a static inventory file with at least one group containing ' +
              'one or more hosts.\n' +
              '2. Run: ansible-inventory -i <your-file> --list\n' +
              '3. Paste the output below.',
            verifyCommand: 'ansible-inventory -i <your-file> --list',
            expectedPattern: '"_meta"',
            expectedPatternDesc: 'Output should be valid JSON containing a "_meta" key (confirms the inventory parsed correctly)',
          },
          quiz: {
            mcq: [
              {
                question: 'What does ansible-playbook\'s --check flag do?',
                options: [
                  'Checks the YAML syntax only, doesn\'t connect to hosts',
                  'Runs a dry run showing what would change, without making real changes',
                  'Runs the playbook twice to verify idempotency',
                  'Checks whether the inventory file exists',
                ],
                answerIndex: 1,
                explanation: '--check is a dry run against real hosts for modules that support check mode.',
              },
              {
                question: 'In an INI inventory, how do you group other groups together under a parent?',
                options: [
                  '[parent:vars]',
                  '[parent:children] listing the child group names',
                  'Nesting is not supported in static inventories',
                  '[parent:hosts]',
                ],
                answerIndex: 1,
                explanation: ':children lets a group be composed of other groups rather than individual hosts.',
              },
            ],
            shortAnswer: [
              {
                question: 'What directory structure lets you define variables specific to a single host without editing the inventory file itself?',
                modelAnswer: 'A host_vars/<hostname>.yml file next to the inventory (and group_vars/<groupname>.yml for group-level variables).',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'ansible-playbooks',
      title: 'Playbooks, Variables & Facts',
      objectiveGroup: 'Create and use playbooks, variables, facts, loops, conditional task execution, and handle task failures',
      lessons: [
        {
          id: 'ansible-playbooks-vars-loops-conditionals',
          title: 'Playbook Structure, Variables, Loops & Conditionals',
          objectiveRef: 'Create and use playbooks, variables, and facts; use loops and conditionals; handle task failures',
          rhelVersion: 'RHEL 9/10, Ansible',
          source: SOURCE_EX294,
          explanation: `A playbook is a YAML list of plays. Each play has: hosts (which group/host to
target), optional become/become_user, an optional vars section, and a tasks list. Each task has a
name (human-readable, shown in output — always give tasks names) and a module call with arguments.

Variables come from many places, roughly lowest-to-highest precedence: role defaults, inventory
group_vars/host_vars, play-level vars:, registered variables (from register:), and -e extra-vars
on the command line (highest — overrides everything, useful for one-off overrides at runtime).
Reference a variable with Jinja2 syntax: "{{ my_var }}".

Loops: loop: [item1, item2] iterates a task over each value, referencing the current one as
"{{ item }}" inside the task. Older with_items: syntax does the same thing; loop: is preferred in
current Ansible. For looping over a list of dicts, loop: "{{ users }}" with item.name / item.state
works the same way.

Conditionals: when: some_condition on a task skips it unless the condition is true, e.g.
when: ansible_facts['os_family'] == "RedHat" or when: my_var is defined. Conditions can combine with
and/or and use Jinja2 tests like is defined, is failed, is success.

Handling failures: by default a failed task stops the whole play for that host. ignore_errors: true
lets the play continue past a failure. register: result captures a task's output (return code,
stdout, changed status, etc.) into a variable for later inspection, often combined with a follow-up
when: result.rc != 0 task. failed_when: and changed_when: let you override Ansible's default
success/change detection for commands that don't naturally report it correctly (e.g. shell/command
module output). Handlers (notify: from a task, triggered by name in a handlers: section) run once,
at the end of a play, only if notified — the standard pattern for "restart this service only if its
config actually changed."`,
          commandReference: [
            { cmd: '- hosts: webservers\n  become: true\n  tasks:', desc: 'Basic play header structure' },
            { cmd: '- name: install httpd\n  dnf:\n    name: httpd\n    state: present', desc: 'A named task calling a module' },
            { cmd: 'loop: "{{ my_list }}"', desc: 'Loop a task over a list, using {{ item }} inside it' },
            { cmd: 'when: ansible_facts[\'os_family\'] == "RedHat"', desc: 'Conditionally run a task' },
            { cmd: 'register: result', desc: "Capture a task's result into a variable" },
            { cmd: 'ignore_errors: true', desc: 'Continue the play even if this task fails' },
            { cmd: 'notify: restart httpd', desc: 'Trigger a handler if this task reports "changed"' },
            { cmd: 'ansible-playbook site.yml -e "env=prod"', desc: 'Pass an extra variable at runtime (highest precedence)' },
          ],
          simDrill: {
            scenario:
              'Write the "when" clause (just the condition, not the full line) that runs a task only if ' +
              'the OS family fact equals "RedHat".',
            checks: [
              {
                prompt: 'Enter the condition:',
                expected: ["^ansible_facts\\['os_family'\\]\\s*==\\s*\"RedHat\"$", '^ansible_facts\\.os_family\\s*==\\s*"RedHat"$'],
                hint: 'Reference the fact as ansible_facts[\'os_family\'] and compare with ==',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your control node, write a small playbook with one play that loops over a list of 2-3 ' +
              'package names and installs them, using loop: and the dnf module.\n' +
              '2. Run it with ansible-playbook, using --check first, then for real.\n' +
              '3. Run: ansible-playbook -i <inventory> <playbook>.yml | tail -5\n' +
              '4. Paste the output below.',
            verifyCommand: 'ansible-playbook -i <inventory> <playbook>.yml | tail -5',
            expectedPattern: 'ok=\\d+',
            expectedPatternDesc: 'Output should include a PLAY RECAP line with "ok=" and no unhandled failures',
          },
          quiz: {
            mcq: [
              {
                question: 'What does register: do in a task?',
                options: [
                  'Registers the module with Ansible Galaxy',
                  "Captures the task's output/return data into a variable for later use",
                  'Marks the task as a handler',
                  'Registers a new managed host',
                ],
                answerIndex: 1,
                explanation: 'register saves the task result (stdout, rc, changed, etc.) so later tasks can reference it.',
              },
              {
                question: 'When does a handler triggered by "notify:" actually run?',
                options: [
                  'Immediately after the notifying task',
                  'Once, at the end of the play, only if it was notified by a task that reported "changed"',
                  'At the start of every play',
                  'Only when --check is used',
                ],
                answerIndex: 1,
                explanation: 'Handlers are deferred to end-of-play and deduplicated, running once even if notified multiple times.',
              },
            ],
            shortAnswer: [
              {
                question: 'What option lets a play continue to the next task on a host even after a task fails?',
                modelAnswer: 'ignore_errors: true on that task',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'ansible-templates',
      title: 'Templates & Content Management',
      objectiveGroup: 'Create and use templates to create customized configuration files',
      lessons: [
        {
          id: 'ansible-templates-jinja2',
          title: 'Jinja2 Templates and the template Module',
          objectiveRef: 'Create and use templates to create customized configuration files',
          rhelVersion: 'RHEL 9/10, Ansible',
          source: SOURCE_EX294,
          explanation: `The template module renders a Jinja2 template file (conventionally named with a
.j2 extension) on the control node, substituting variables and logic, then copies the rendered
result to the managed node. This is how you generate per-host config files (e.g. an Apache vhost
with a hostname baked in) from one shared template plus host/group variables.

Basic syntax inside a .j2 file: {{ variable }} substitutes a value; {% if condition %} ... {% endif %}
and {% for item in list %} ... {% endfor %} give you conditionals and loops directly inside the
template text, not just in the playbook. Example vhost.conf.j2 snippet:

<VirtualHost *:{{ http_port }}>
  ServerName {{ ansible_facts['hostname'] }}
</VirtualHost>

Using it from a task: template: src=vhost.conf.j2 dest=/etc/httpd/conf.d/vhost.conf, which pulls
src from the playbook's templates/ directory by default (Ansible's default file-search path
convention) and writes the rendered file to dest on the managed host. Like most modules, template is
idempotent — it only reports "changed" if the rendered content actually differs from what's already
on disk.

Common template task options: owner/group/mode set permissions on the resulting file at the same
time it's rendered (avoiding a separate file/mode task); backup: true saves a timestamped copy of
the previous file before overwriting, useful if you need a rollback path. Contrast with the copy
module — copy pushes a file byte-for-byte with no variable substitution; template is specifically
for files that need per-host customization. validate: lets you run a syntax-check command against
the rendered file before it's put in place (e.g. validate: "visudo -cf %s" for sudoers-style files),
so a bad template doesn't get deployed and potentially break a service.`,
          commandReference: [
            { cmd: 'templates/vhost.conf.j2', desc: 'Default location Ansible looks for template source files' },
            { cmd: '{{ ansible_facts[\'hostname\'] }}', desc: 'Insert a fact value into a template' },
            { cmd: '{% if env == "prod" %} ... {% endif %}', desc: 'Conditional block inside a Jinja2 template' },
            { cmd: '{% for u in users %}{{ u.name }}{% endfor %}', desc: 'Loop inside a Jinja2 template' },
            {
              cmd: 'template: src=vhost.conf.j2 dest=/etc/httpd/conf.d/vhost.conf owner=root mode="0644"',
              desc: 'Render a template to a managed host with ownership/permissions set',
            },
            { cmd: 'validate: "httpd -t -f %s"', desc: 'Validate rendered content before it replaces the live file' },
          ],
          simDrill: {
            scenario:
              'Write the Jinja2 expression (just the {{ }} part) to insert the value of the variable ' +
              '"http_port" into a template.',
            checks: [
              {
                prompt: 'Enter the expression:',
                expected: ['^\\{\\{\\s*http_port\\s*\\}\\}$'],
                hint: 'Jinja2 variable substitution: {{ variable_name }}',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your control node, create templates/motd.j2 containing a line like ' +
              '"Managed by Ansible - host: {{ ansible_facts[\'hostname\'] }}".\n' +
              '2. Write a task using the template module to render it to /etc/motd on a managed node.\n' +
              '3. Run the playbook, then check the result on the managed node.\n' +
              '4. Run: cat /etc/motd\n' +
              '5. Paste the output below.',
            verifyCommand: 'cat /etc/motd',
            expectedPattern: 'Managed by Ansible',
            expectedPatternDesc: 'Output should contain "Managed by Ansible" followed by the actual hostname (not the literal Jinja2 syntax)',
          },
          quiz: {
            mcq: [
              {
                question: 'What is the key difference between the copy and template modules?',
                options: [
                  'copy is faster, template is slower, otherwise identical',
                  'template renders Jinja2 variables/logic before deploying the file; copy pushes the file as-is',
                  'copy only works locally, template works remotely',
                  'They are aliases for the same module',
                ],
                answerIndex: 1,
                explanation: 'template processes {{ }} and {% %} syntax; copy performs a literal byte-for-byte file transfer.',
              },
              {
                question: 'What does the "validate:" option on a template task do?',
                options: [
                  'Validates the YAML syntax of the playbook',
                  'Runs a given command against the rendered file before it replaces the live file, aborting if it fails',
                  'Checks that the destination directory exists',
                  'Confirms the managed host is reachable',
                ],
                answerIndex: 1,
                explanation: 'validate: runs a syntax-check command (with %s as the rendered temp file) before committing the change.',
              },
            ],
            shortAnswer: [
              {
                question: 'What file extension convention is typically used for Ansible Jinja2 template source files?',
                modelAnswer: '.j2 (e.g. vhost.conf.j2)',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'ansible-roles',
      title: 'Roles & Collections',
      objectiveGroup: 'Create and work with roles; download roles/collections from Ansible Galaxy',
      lessons: [
        {
          id: 'ansible-roles-galaxy',
          title: 'Role Structure and Ansible Galaxy',
          objectiveRef: 'Create and work with roles; download roles and use Content Collections from Ansible Galaxy',
          rhelVersion: 'RHEL 9/10, Ansible',
          source: SOURCE_EX294,
          explanation: `A role packages tasks, variables, templates, handlers, and files into a reusable,
shareable unit with a standard directory layout, instead of one long playbook. ansible-galaxy role
init myrole scaffolds the structure:

myrole/tasks/main.yml (the task list, same as an inline tasks: section)
myrole/handlers/main.yml
myrole/templates/ (for the template module's src files)
myrole/files/ (for the copy module's src files)
myrole/vars/main.yml (high-precedence variables)
myrole/defaults/main.yml (low-precedence variables — meant to be overridden by callers)
myrole/meta/main.yml (role metadata, dependencies on other roles)

Using a role in a playbook: either a roles: list under a play (roles: [myrole]), or the more
flexible include_role: / import_role: task form, which lets you apply a role mid-tasks-list rather
than only before all tasks. The difference between include_* and import_*: import is resolved at
playbook-parse time (static), include is resolved at run time (dynamic) — import supports things
like --list-tasks properly but can't use loop:; include can be looped and conditionally skipped more
flexibly. For RHCE-level work, roles: at the play level is the most common pattern to know cold.

Ansible Galaxy (galaxy.ansible.com) hosts community and Red Hat-published roles and collections.
ansible-galaxy role install <name> downloads a role; ansible-galaxy collection install <namespace.name>
downloads a collection (a larger bundle of roles, modules, and plugins, referenced as
namespace.collection.module_name in tasks once installed, e.g. ansible.posix.firewalld). A
requirements.yml file lists roles/collections a project needs, installed in bulk with
ansible-galaxy install -r requirements.yml (or collection install -r requirements.yml) — this is
the standard way to pin and reproduce a project's dependencies rather than installing ad hoc.`,
          commandReference: [
            { cmd: 'ansible-galaxy role init myrole', desc: 'Scaffold a new role\'s standard directory structure' },
            { cmd: 'ansible-galaxy role install geerlingguy.mysql', desc: 'Install a role from Ansible Galaxy' },
            { cmd: 'ansible-galaxy collection install ansible.posix', desc: 'Install a collection from Ansible Galaxy' },
            { cmd: 'ansible-galaxy install -r requirements.yml', desc: 'Install all roles/collections pinned in a requirements file' },
            { cmd: 'roles:\n  - myrole', desc: 'Apply a role to a play' },
            { cmd: 'include_role:\n  name: myrole', desc: 'Apply a role dynamically, mid-task-list' },
          ],
          simDrill: {
            scenario: 'Scaffold a new Ansible role named "webserver" using ansible-galaxy.',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^ansible-galaxy\\s+role\\s+init\\s+webserver$'],
                hint: 'Syntax: ansible-galaxy role init <role-name>',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your control node, run ansible-galaxy role init webserver and inspect the generated ' +
              'directory structure.\n' +
              '2. Add a simple task to roles/webserver/tasks/main.yml (e.g. install a package) and reference ' +
              'the role from a playbook, then run it.\n' +
              '3. Run: find roles/webserver -type f\n' +
              '4. Paste the output below.',
            verifyCommand: 'find roles/webserver -type f',
            expectedPattern: 'tasks/main\\.yml',
            expectedPatternDesc: 'Output should list roles/webserver/tasks/main.yml among the generated files',
          },
          quiz: {
            mcq: [
              {
                question: 'What is the purpose of a role\'s defaults/main.yml versus vars/main.yml?',
                options: [
                  'They are functionally identical',
                  'defaults/ holds low-precedence variables meant to be overridden by callers; vars/ holds high-precedence variables',
                  'defaults/ is for handlers only',
                  'vars/ is deprecated in favor of defaults/',
                ],
                answerIndex: 1,
                explanation: 'defaults/ is the "sensible fallback" layer; vars/ intentionally overrides most other variable sources.',
              },
              {
                question: 'What is a key practical difference between import_role and include_role?',
                options: [
                  'No difference, they are aliases',
                  'import_role is resolved statically at parse time; include_role is resolved dynamically at run time, and supports looping',
                  'include_role only works with collections',
                  'import_role cannot be used inside a play',
                ],
                answerIndex: 1,
                explanation: 'Static (import) vs dynamic (include) resolution affects things like --list-tasks output and loop: support.',
              },
            ],
            shortAnswer: [
              {
                question: 'What command installs every role/collection listed in a requirements.yml file?',
                modelAnswer: 'ansible-galaxy install -r requirements.yml (or ansible-galaxy collection install -r requirements.yml for collections specifically)',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'ansible-automation',
      title: 'Automating Linux Administration Tasks',
      objectiveGroup: 'Manage software, storage, files, task scheduling, security, and users/groups via Ansible modules',
      lessons: [
        {
          id: 'ansible-automation-rhcsa-modules',
          title: 'Re-Implementing RHCSA Tasks with Modules',
          objectiveRef:
            'Manage software/packages/repositories, services, firewall rules, file systems, storage devices, file content, archiving, task scheduling, and users/groups using Ansible modules',
          rhelVersion: 'RHEL 9/10, Ansible',
          source: SOURCE_EX294,
          explanation: `EX294 explicitly re-tests RHCSA-level administration, but done through modules
instead of typed shell commands. The pattern across almost all of these: find the module named after
the concept (dnf, service/systemd, firewalld, user, group, cron, archive, lvg/lvol, mount, copy/lineinfile),
give it name/state (and other) arguments, and let idempotency handle "already correct" cases safely.

Packages: dnf module — name, state: present/absent/latest. Multiple packages can be a list under name.

Services: the systemd module (service also works but systemd is more explicit on RHEL) —
name: httpd, state: started/stopped/restarted, enabled: true/false — mirrors systemctl start +
enable in one task.

Firewall: the firewalld module (from the ansible.posix collection) — service: http or port: 8080/tcp,
permanent: true, state: enabled/disabled, and immediate: true to also apply it live without a
separate reload step.

Storage/filesystems: lvg (volume groups), lvol (logical volumes), filesystem (mkfs equivalent —
fstype: xfs), and mount (manages /etc/fstab entries directly, with state: mounted meaning "mount now
AND persist in fstab", versus state: present which only edits fstab without mounting).

File content: lineinfile ensures a specific line exists (or is absent) in a file, matched/replaced by
regexp — useful for one-line config tweaks without templating a whole file. blockinfile does the same
for multi-line blocks, wrapped in managed markers so re-runs update cleanly.

Archiving: the archive module creates tar/zip archives; unarchive extracts them (and can fetch +
extract in one step with a remote src).

Scheduling: the cron module manages individual crontab entries idempotently (name, minute, hour,
job) instead of hand-editing crontab -e.

Users/groups: the user and group modules mirror useradd/groupadd — name, state: present/absent,
groups:, append: true (equivalent to usermod -aG, and just as easy to forget and wipe existing
groups if you omit append).`,
          commandReference: [
            { cmd: 'dnf:\n  name: httpd\n  state: present', desc: 'Install a package' },
            { cmd: 'systemd:\n  name: httpd\n  state: started\n  enabled: true', desc: 'Start and enable a service' },
            {
              cmd: 'firewalld:\n  service: http\n  permanent: true\n  immediate: true\n  state: enabled',
              desc: 'Open a firewalld service, persistently and immediately',
            },
            { cmd: 'mount:\n  path: /data\n  src: /dev/vg1/lv1\n  fstype: xfs\n  state: mounted', desc: 'Mount a filesystem and persist it in fstab' },
            {
              cmd: 'lineinfile:\n  path: /etc/sysctl.conf\n  regexp: "^net.ipv4.ip_forward"\n  line: "net.ipv4.ip_forward = 1"',
              desc: 'Ensure a specific config line exists',
            },
            { cmd: 'cron:\n  name: "nightly backup"\n  minute: "0"\n  hour: "2"\n  job: "/usr/local/bin/backup.sh"', desc: 'Manage a cron job' },
            { cmd: 'user:\n  name: alice\n  groups: wheel\n  append: true', desc: 'Add a user to a supplementary group without wiping existing ones' },
          ],
          simDrill: {
            scenario:
              'Write the module argument line (just the state line) that would install a package as ' +
              '"latest" instead of merely "present".',
            checks: [
              {
                prompt: 'Enter the line:',
                expected: ['^state:\\s*latest$'],
                hint: 'The dnf/package module state argument for "install and keep updated" is: state: latest',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your control node, write a short playbook that installs a package, starts+enables a ' +
              'service, and opens its port in firewalld, using the dnf/systemd/firewalld modules.\n' +
              '2. Run it against a managed node.\n' +
              '3. Run: ansible-playbook -i <inventory> <playbook>.yml -v | tail -10\n' +
              '4. Paste the output below.',
            verifyCommand: 'ansible-playbook -i <inventory> <playbook>.yml -v | tail -10',
            expectedPattern: 'failed=0',
            expectedPatternDesc: 'PLAY RECAP should show failed=0 for the target host',
          },
          quiz: {
            mcq: [
              {
                question: 'What does the mount module\'s state: mounted do that state: present does not?',
                options: [
                  'No difference',
                  'mounted both writes the fstab entry AND mounts it now; present only writes fstab without mounting',
                  'present mounts immediately; mounted only edits fstab',
                  'mounted is only for NFS',
                ],
                answerIndex: 1,
                explanation: 'state: mounted = fstab entry + active mount; state: present = fstab entry only, no immediate mount.',
              },
              {
                question: 'In the user module, what does append: true do when combined with groups:?',
                options: [
                  'It appends the username to a log file',
                  'It adds the listed groups to the user\'s existing supplementary groups instead of replacing them',
                  'It is required for the module to run at all',
                  'It creates a new group if one doesn\'t exist',
                ],
                answerIndex: 1,
                explanation: 'Without append: true, groups: replaces all existing supplementary group memberships — same footgun as usermod -G.',
              },
            ],
            shortAnswer: [
              {
                question: 'Which module manages an individual crontab entry idempotently, without hand-editing crontab -e?',
                modelAnswer: 'The cron module',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'ansible-vault',
      title: 'Ansible Vault & Security',
      objectiveGroup: 'Use Ansible Vault to protect sensitive data',
      lessons: [
        {
          id: 'ansible-vault-encryption',
          title: 'Encrypting Secrets with Ansible Vault',
          objectiveRef: 'Use Ansible Vault to protect sensitive data',
          rhelVersion: 'RHEL 9/10, Ansible',
          source: SOURCE_EX294,
          explanation: `Playbooks and variable files often need real secrets — database passwords, API
tokens — which should never sit in plain text in a repo. Ansible Vault encrypts files (or individual
variable values) so they're safe to commit, decrypted transparently at playbook-run time given the
right password.

ansible-vault create secrets.yml opens an editor to create a new encrypted file directly.
ansible-vault encrypt existing_vars.yml encrypts a file that already exists in plain text.
ansible-vault edit secrets.yml decrypts, opens your editor, then re-encrypts on save — the file is
never left decrypted on disk. ansible-vault view secrets.yml prints decrypted content without
opening an editor (read-only). ansible-vault decrypt secrets.yml permanently removes encryption
(rarely what you want mid-project). ansible-vault rekey secrets.yml changes the password without
touching the plaintext content.

Running a playbook that includes vault-encrypted files requires supplying the password:
--ask-vault-pass prompts interactively; --vault-password-file <path> reads it from a file (which
itself must be kept out of version control and permissioned tightly — 0600). For CI/automation, a
vault password file (or a script that outputs the password, referenced the same way) is standard
practice over interactive prompts.

You can encrypt a single variable value instead of a whole file with ansible-vault encrypt_string
'supersecret' --name 'db_password' — this outputs a !vault-tagged block you paste directly into an
otherwise-plaintext vars file, so only the sensitive value is encrypted and the rest of the file
stays readable/diffable in version control.

Multiple vault passwords/IDs are supported via --vault-id label@source, letting different
environments (dev/prod) use different vault passwords within the same project.`,
          commandReference: [
            { cmd: 'ansible-vault create secrets.yml', desc: 'Create a new encrypted file' },
            { cmd: 'ansible-vault encrypt vars.yml', desc: 'Encrypt an existing plaintext file' },
            { cmd: 'ansible-vault edit secrets.yml', desc: 'Decrypt, edit, and re-encrypt a file' },
            { cmd: 'ansible-vault view secrets.yml', desc: 'Print decrypted content without editing' },
            { cmd: 'ansible-vault rekey secrets.yml', desc: 'Change the vault password on a file' },
            { cmd: "ansible-vault encrypt_string 'secret' --name 'db_password'", desc: 'Encrypt a single variable value for inline use' },
            { cmd: 'ansible-playbook site.yml --ask-vault-pass', desc: 'Run a playbook, prompting for the vault password' },
            { cmd: 'ansible-playbook site.yml --vault-password-file ~/.vault_pass', desc: 'Run a playbook, reading the vault password from a file' },
          ],
          simDrill: {
            scenario: 'Open the encrypted file secrets.yml for editing (decrypt, edit, re-encrypt on save).',
            checks: [
              {
                prompt: 'Enter the command:',
                expected: ['^ansible-vault\\s+edit\\s+secrets\\.yml$'],
                hint: 'Syntax: ansible-vault edit <file>',
              },
            ],
          },
          labTask: {
            instructions:
              '1. On your control node, create an encrypted file: ansible-vault create secrets.yml (set any password you\'ll remember).\n' +
              '2. Add a fake variable like db_password: test123, save, and exit.\n' +
              '3. Confirm it\'s actually encrypted at rest.\n' +
              '4. Run: file secrets.yml && head -c 100 secrets.yml\n' +
              '5. Paste the output below.',
            verifyCommand: 'file secrets.yml && head -c 100 secrets.yml',
            expectedPattern: '\\$ANSIBLE_VAULT',
            expectedPatternDesc: 'The raw file content should start with $ANSIBLE_VAULT;1.1;AES256 (proof it\'s encrypted, not plaintext)',
          },
          quiz: {
            mcq: [
              {
                question: 'What is the difference between ansible-vault edit and ansible-vault decrypt?',
                options: [
                  'No difference',
                  'edit decrypts, lets you change content, and re-encrypts on save; decrypt permanently removes encryption',
                  'decrypt is temporary, edit is permanent',
                  'edit only works on strings, decrypt only works on files',
                ],
                answerIndex: 1,
                explanation: 'edit keeps the file encrypted at rest throughout; decrypt leaves plaintext on disk afterward.',
              },
              {
                question: 'What does ansible-vault encrypt_string let you do that encrypting a whole file does not?',
                options: [
                  'Encrypt faster',
                  'Encrypt just one variable value, keeping the rest of a vars file readable/diffable in plain text',
                  'Encrypt without a password',
                  'It is identical to encrypting the whole file',
                ],
                answerIndex: 1,
                explanation: 'encrypt_string produces a single !vault-tagged value to paste inline, leaving surrounding content in plaintext.',
              },
            ],
            shortAnswer: [
              {
                question: 'What flag lets ansible-playbook read the vault password from a file instead of prompting interactively?',
                modelAnswer: '--vault-password-file <path>',
              },
            ],
          },
        },
      ],
    },
  ],
}
