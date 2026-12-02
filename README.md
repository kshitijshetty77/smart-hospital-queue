# Smart Hospital Queue Management

A static HTML/CSS/JavaScript educational demo featuring a binary min-heap priority queue, FIFO queue, token generation, registration, live dashboard, history, and localStorage persistence.

## Run in VS Code
1. Extract the ZIP.
2. Open the `smart-hospital-queue` folder in VS Code.
3. Install the **Live Server** VS Code extension (optional).
4. Right-click `index.html` and choose **Open with Live Server**, or double-click `index.html` to open it in a browser.

## Data structure operations
- `MinHeap.push`: O(log n)
- `MinHeap.pop`: O(log n)
- `MinHeap.peek`: O(1)
- `Queue.enqueue`: amortized O(1)
- `Queue.dequeue`: amortized O(1)
- Equal priorities are ordered by registration sequence.

## Important limitations
- Demo only; not clinically validated and **not** suitable for actual hospital patient records.
- Records are saved only in the current browser's localStorage; there is no backend, authentication, encryption, audit trail, or cross-device synchronization.
- The doctor list is sample data.
- Estimated queue workload assumes 10 minutes per patient and is not a reliable appointment estimate.
- Calling a patient marks them completed immediately in this demo.
- The normal FIFO queue is maintained to illustrate the structure; the min-heap drives selection for all priority levels.
