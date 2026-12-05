export function getUserId(): string {
    let id = localStorage.getItem("torchbound-userId")

    if (id === null) {
        id = crypto.randomUUID();
        localStorage.setItem("torchbound-userId", id);
    }

    return id;
}