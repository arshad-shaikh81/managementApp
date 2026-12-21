self.addEventListener("fetch", (event) => {
    if (event.request.mode !== "navigate") return;
    event.respondWith(
        fetch(event.request).catch(() =>
            new Response("<h2>You are offline. Please check your internet.</h2>", {
                headers: { "Content-Type": "text/html" }
            })
        )
    );
});