<template>
  <input type="checkbox" v-model="form.newsletter" /> Subscribe me to the newsletter
</template>
<script>
export default { data() { return { form: { newsletter: true } }; } };
</script>
