# Wrenchy dispatch simulator

This GitHub Pages branch demonstrates how the [Java system](https://github.com/24bet10066/Wrenchy) routes repair jobs. All records are fictional. There is no connection to the production database, messaging systems or booking API.

The data in scenarios.js comes from running AssignmentEngine and JobStatus at commit a0e7750. The Java engine selected the highest-ranked candidate repeatedly, removing each winner to obtain a ranking for six appliance types and three shifts. Availability filters the resulting rankings. The displayed score follows the engine's skill, workload and trust weights.

For each pair of JobStatus values, the simulator includes an edge only when canTransitionTo returned true. Try a customer visit, request a part, complete the repair, then open a revisit and choose a different technician. A cancelled job has no further transitions.

Serve this directory with any static HTTP server. No build step, API token or third-party packages are required.
