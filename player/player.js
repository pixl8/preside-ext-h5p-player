/**
 * Runs an H5P activity in a page of its own, and tells the page around it what happens by message.
 * See README.md for the files this expects and the messages it sends.
 *
 * This file is part of preside-ext-h5p-player.
 * Copyright (C) 2026 Pixl8 Interactive. Licensed under the GNU General Public License version 3:
 * https://www.gnu.org/licenses/gpl-3.0.html
 */
( function() {
	"use strict";

	var SAVE_AFTER = 3;

	// Whatever follows the page's address, such as ?v=2, is added to the player's files so that browsers fetch new ones
	var VERSION = window.location.search;

	// H5P adds the site's address to the front of any that are not complete
	var FOLDER = window.location.href.replace( /[?#].*$/, "" ).replace( /\/[^\/]*$/, "" );

	var activity, state, started = false;

	function send( type, data ) {
		window.parent.postMessage( { source : "h5p-player", type : type, data : data }, "*" );
	}

	function fail() {
		send( "error" );
	}

	// Browsers refuse storage to isolated pages, and H5P stops if there is none
	[ "localStorage", "sessionStorage" ].forEach( function( name ) {
		try {
			window[ name ].getItem( "h5p" );
		} catch( e ) {
			var items = {};
			Object.defineProperty( window, name, { value : {
				  getItem    : function( key ) { return Object.prototype.hasOwnProperty.call( items, key ) ? items[ key ] : null; }
				, setItem    : function( key, value ) { items[ key ] = String( value ); }
				, removeItem : function( key ) { delete items[ key ]; }
				, clear      : function() { items = {}; }
			} } );
		}
	} );

	// The page around this one answers "ready" with the person's saved place, which must be known before the activity starts
	window.addEventListener( "message", function( event ) {
		if ( event.source === window.parent && event.data && event.data.source === "h5p-host" && state === undefined ) {
			state = event.data.state || "{}";
			start();
		}
	} );

	addStyles( "_player/styles/h5p.css" + VERSION );
	addStyles( "_libraries.css" );

	fetch( "_activity.json" )
		.then( function( response ) {
			if ( !response.ok ) {
				throw new Error( response.status );
			}
			return response.json();
		} )
		.then( function( data ) {
			activity = data;
			document.title = activity.title;
			document.documentElement.lang = activity.language;
			start();
		} )
		.catch( function( e ) {
			fail();
			throw e;
		} );

	send( "ready" );

	function start() {
		if ( started || !activity || state === undefined ) {
			return;
		}
		started = true;

		window.H5PIntegration = getIntegration();
		// H5P would otherwise start before its libraries are here
		window.H5P = { preventInit : true };

		addScript( "_player/frame.bundle.js" + VERSION, function() {
			addScript( "_libraries.js", run );
		} );
	}

	function getIntegration() {
		return {
			  baseUrl            : FOLDER
			, url                : FOLDER
			, siteUrl            : FOLDER
			, urlLibraries       : FOLDER
			, postUserStatistics : false
			, saveFreq           : SAVE_AFTER
			, l10n               : { H5P : activity.strings }
			, loadedJs           : []
			, loadedCss          : []
			, core               : { scripts : [], styles : [] }
			, contents           : { "cid-1" : {
				  library         : activity.library
				, jsonContent     : activity.content
				, fullScreen      : activity.fullScreen ? "1" : "0"
				, url             : "urn:h5p-player"
				, contentUrl      : FOLDER + "/content"
				, title           : activity.title
				, metadata        : { title : activity.title }
				, displayOptions  : { frame : false, "export" : false, embed : false, copyright : false, icon : false }
				, contentUserData : [ { state : state } ]
			} }
		};
	}

	function addStyles( href ) {
		var link = document.createElement( "link" );
		link.rel  = "stylesheet";
		link.href = href;
		// Before the page's own styles, which let the page grow with the activity
		document.head.insertBefore( link, document.head.querySelector( "style" ) );
	}

	function addScript( src, callback ) {
		var script = document.createElement( "script" );
		script.src     = src;
		script.onload  = callback;
		script.onerror = fail;
		document.head.appendChild( script );
	}

	function run() {
		var H5P = window.H5P, lastHeight = 0;

		H5P.setUserData = function( contentId, dataType, data, options ) {
			if ( dataType === "state" && !( options && options.subContentId ) ) {
				send( "state", JSON.stringify( data ) );
			}
		};

		H5P.externalDispatcher.on( "xAPI", function( event ) {
			var statement  = event.data.statement || {}, context = statement.context || {}, verb = event.getVerb();
			var isPart     = context.contextActivities && context.contextActivities.parent && context.contextActivities.parent.length;
			var isFinished = [ "answered", "completed", "passed", "failed" ].indexOf( verb ) !== -1;

			// Activities such as course presentations also report each question in them
			if ( isFinished && !isPart ) {
				// Otherwise the last answer would be lost if the person left before the next regular save
				var instance = H5P.instances[ 0 ], place = instance && instance.getCurrentState ? instance.getCurrentState() : undefined;
				if ( place !== undefined ) {
					send( "state", JSON.stringify( place ) );
				}
				send( "result", { score : event.getScore(), max : event.getMaxScore() } );
			}
		} );

		try {
			H5P.init( document.body );
		} catch( e ) {
			fail();
			throw e;
		}

		function sendHeight() {
			var height = Math.ceil( document.body.getBoundingClientRect().height );
			if ( height && height !== lastHeight ) {
				lastHeight = height;
				send( "height", height );
			}
		}
		new window.ResizeObserver( sendHeight ).observe( document.body );
		sendHeight();
	}
} )();
