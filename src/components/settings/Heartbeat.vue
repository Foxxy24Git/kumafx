<template>
    <form class="my-4" @submit.prevent="save">
        <label for="heartbeat-interval" class="form-label">Interval heartbeat (detik)</label>
        <input id="heartbeat-interval" v-model.number="interval" class="form-control" type="number" min="1" max="2147483" step="1" required />
        <div class="form-text">Terapkan interval ini ke semua monitor dan grup yang ada.</div>
        <button class="btn btn-primary mt-4" type="submit" :disabled="saving">{{ $t("Save") }}</button>
    </form>
</template>

<script>
export default {
    data() {
        return { interval: 60, saving: false };
    },
    mounted() {
        this.$root.getSocket().emit("getHeartbeatInterval", (res) => {
            if (res.ok && res.interval != null) {
                this.interval = res.interval;
            }
        });
    },
    methods: {
        save() {
            this.saving = true;
            this.$root.getSocket().emit("setHeartbeatInterval", this.interval, (res) => {
                this.saving = false;
                this.$root.toastRes(res);
            });
        },
    },
};
</script>
