<link href='https://api.mapbox.com/mapbox-gl-js/v2.6.1/mapbox-gl.css' rel='stylesheet' />

<div id='map' class="map-rounded">
</div>

<script src='https://api.mapbox.com/mapbox-gl-js/v2.6.1/mapbox-gl.js'></script>
<script>
    mapboxgl.accessToken =
        'pk.eyJ1Ijoid2lsbGlhbXJ1dHo5NyIsImEiOiJjanFuNm1ubmowaTI0NDJub293N2d2d202In0.zrTGOoZP0GAWqjQn-gKxqw';
    const map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/light-v11',
        center: [ {{$longitude}}, {{$latitude}} ],
        zoom: 15,
    });

    const marker = new mapboxgl.Marker()
        .setLngLat([ {{$longitude}}, {{$latitude}} ])
        .addTo(map);

    map.on('load', () => {
        map.resize();
    });
</script>


  <style>
    .map-rounded {
        height: 485px;
        margin-bottom: 20px;
        border-radius: 40px;
        overflow: hidden;
    }


    @media (max-width: 768px) {
        .map-rounded {
        height: 385px;
        }
    }
</style>

