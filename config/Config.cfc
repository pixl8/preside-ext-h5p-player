/**
 * This file is part of preside-ext-h5p-player.
 * Copyright (C) 2026 Pixl8 Interactive. Licensed under the GNU General Public License version 3: see LICENSE.
 */
component {

	public void function configure( required struct config ) {
		var settings = arguments.config.settings ?: {};

		settings.features.h5pPlayer = { enabled=true };

		settings.h5pPlayer        = settings.h5pPlayer ?: {};
		settings.h5pPlayer.folder = ReReplace( GetDirectoryFromPath( GetCurrentTemplatePath() ), "[\\/]config[\\/]$", "" ) & "/player";
	}

}
