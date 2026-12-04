How-to add a layer search
=========================

Search operations are only supported on ``vector``, ``geojson``,
``ags-vector``, ``wfs``, and ``mapserver-wfs`` map-source types.

You can also add search operations to ``ags``, ``wms``, and  ``mapserver`` mapsources using the query-as technique.

Add a supported vector map-source
---------------------------------

This how-to references the ``firestations`` source and ``fire_stations``
layer. For more information on setting those up in your local demo, read
the :doc:`/howto/addlayer/add-a-layer` guide. This example
creates a WFS-source for the Firestations layer.

Add the following to ``mapbook.xml``:

::

    <map-source name="firestations-wfs" type="mapserver-wfs">
        <file>./demo/firestations/firestations.map</file>
        <param name="typename" value="ms:fire_stations" />
        <layer name="fire_stations" selectable="true" title="Firestations">
            <template name="search"><![CDATA[
            <div class="result-item">
                <div class="result-title">
                Firestation
                </div>
                <b>Station City:</b> {{ properties.Dak_GIS__4 }}<br>
                <b>Station Number:</b> {{ properties.Dak_GIS__5 }}<br>
            <div>
            ]]></template>
        </layer>
    </map-source>

Configure a search service
--------------------------

In ``app.js``, a new search service needs configured for that layer:

.. code:: javascript

    // Add a search service
    app.registerService('search-firestations', SearchService, {
        // search only the firestations-wfs/fire_stations layer.
        searchLayers: ['firestations-wfs/fire_stations'],
        // Dak_GIS__4 stores the name of the Firestation's city.
        fields: [
            {type: 'text', label: 'Station city', name: 'Dak_GIS__4'}
        ]
    });

Add the search service to the toolbar
-------------------------------------

In the ``mapbook.xml``:

1. Find the ``<toolbar>`` element.
2. Inside the ``<toolbar>`` element, add the follow entry for the new
   search service:

   .. code:: xml

       <tool name="search-firestations" title="Search Firestations" type="service"/>

Mobile toolbar shortcut
-----------------------

The mobile example uses HTML navigation in ``examples/mobile/index.html``
(rather than the desktop mapbook toolbar). Its Search parcels button starts
``search`` and opens the existing service panel directly; the Results tab
remains the active panel indicator. Clicking Results only revisits that panel.

To add another search shortcut:

#. Load ``../geomoose/dist/services/search.js`` before ``mobile.js``.
#. Register a ``SearchService`` in ``mobile.js`` after the mapbook loads.
   Follow the existing ``search`` registration: set ``fields`` to layer attribute
   names, ``searchLayers`` to mapbook source/layer paths, and validate non-empty
   input. Validation receives an object keyed by field name.
#. Provide a result template. The example sets ``template: '@identify'`` to
   reuse parcel details already defined on ``vector-parcels/parcels`` and sets
   ``showGrid: false`` because mobile does not mount a grid. The template's
   **Zoom to Parcel** button calls ``app.highlightFeatures()`` with the parcel's
   PIN to apply the hot result style, then ``app.zoomToExtent()`` with its bounds.
   Both ``app.zoomToExtent()`` and ``app.zoomTo()`` emit a ``show-map`` UI hint,
   which the mobile app uses to switch back to the map. Other layers must supply
   their own template.
#. Add a native button to the mobile navbar, replacing ``search`` with your
   registered service name:

   .. code:: html

       <li class="nav-item">
           <button type="button" class="btn btn-link nav-link w-100"
                   data-tab="service-tab" data-service="search"
                   title="Search parcels" aria-label="Search parcels">
               <i class="fa fa-search" aria-hidden="true"></i>
           </button>
       </li>

The shared navigation handler starts the service named by ``data-service``
before opening ``data-tab``, passing the options object required by
``app.startService(service, {})``. Use a button, not another tab anchor: this provides
keyboard activation and leaves Results as the sole active service-panel tab.
Load the appropriate service script when using a different service class.
